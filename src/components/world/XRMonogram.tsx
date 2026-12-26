'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { getWorldMaterials } from './materials';
import { useWorldStore } from '@/store/useWorldStore';
import { sound } from '@/lib/sound';

// Exact SVG polygon paths from public/brand/xr-monogram.svg (viewBox="0 0 693 531")
const SVG_X_VERTS: Array<[number, number]> = [
  [17, 150],
  [206, 332],
  [18, 511],
  [146, 512],
  [271, 391],
  [400, 514],
  [525, 514],
  [333, 331],
  [490, 180],
  [458, 150],
  [396, 151],
  [273, 267],
  [144, 150],
];

const SVG_R_VERTS: Array<[number, number]> = [
  [89, 18],
  [272, 194],
  [337, 146],
  [283, 96],
  [481, 98],
  [578, 189],
  [422, 338],
  [609, 514],
  [677, 514],
  [677, 460],
  [543, 336],
  [671, 220],
  [671, 160],
  [509, 19],
];

const SVG_CX = 347.0;
const SVG_CY = 266.0;
const WORLD_SCALE = 4.2 / 660;

const EXTRUDE_DEPTH = 0.44;
const BASE_FLOAT_Y = 2.35;

const COLOR_CRIMSON = new THREE.Color('#e11d2e');
const COLOR_CREAM = new THREE.Color('#f8e3c7');
const COLOR_BEVEL_EMISSIVE_IDLE = new THREE.Color('#3b2416');
const COLOR_BEVEL_EMISSIVE_HOVER = new THREE.Color('#7f1d1d');

function buildCCWShape(verts: Array<[number, number]>): THREE.Shape {
  const pts = verts.map(
    ([x, y]) => new THREE.Vector2((x - SVG_CX) * WORLD_SCALE, (SVG_CY - y) * WORLD_SCALE),
  );
  if (THREE.ShapeUtils.isClockWise(pts)) {
    pts.reverse();
  }
  const shape = new THREE.Shape(pts);
  shape.closePath();
  return shape;
}

export function createXRMonogramShapes(): THREE.Shape[] {
  return [buildCCWShape(SVG_X_VERTS), buildCCWShape(SVG_R_VERTS)];
}

export interface XRMonogramProps {
  dissolveProgress?: number;
  onClick?: () => void;
}

export function XRMonogram({ dissolveProgress = 0, onClick }: XRMonogramProps) {
  const floatGroupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const edgesRef = useRef<THREE.LineSegments>(null);
  const plinthRingRef = useRef<THREE.MeshStandardMaterial>(null);

  const [hovered, setHovered] = useState(false);
  const hoverAmountRef = useRef(0);
  const edgeColorTmp = useRef(new THREE.Color());
  const bevelEmissiveTmp = useRef(new THREE.Color());

  const activeZone = useWorldStore((s) => s.activeZone);
  const reducedMotion = useWorldStore((s) => s.reducedMotion);
  const flyToZone = useWorldStore((s) => s.flyToZone);
  const setHoverLabel = useWorldStore((s) => s.setHoverLabel);

  // Build exact extruded geometry + edge lines + beveled circular plinth once
  const resources = useMemo(() => {
    const shapes = createXRMonogramShapes();

    const extrudeGeo = new THREE.ExtrudeGeometry(shapes, {
      depth: EXTRUDE_DEPTH,
      bevelEnabled: true,
      bevelThickness: 0.065,
      bevelSize: 0.048,
      bevelOffset: 0,
      bevelSegments: 4,
      curveSegments: 8,
    });
    extrudeGeo.translate(0, 0, -EXTRUDE_DEPTH * 0.5);
    extrudeGeo.computeVertexNormals();

    const edgesGeo = new THREE.EdgesGeometry(extrudeGeo, 28);

    // Clone shared materials so hover/dissolve mutations stay local to this component
    const shared = getWorldMaterials();
    const capMat = shared.darkTitanium.clone();
    capMat.color.set('#18181c');
    capMat.metalness = 0.94;
    capMat.roughness = 0.22;
    capMat.clearcoat = 0.35;

    const bevelMat = shared.champagneBevel.clone();
    bevelMat.color.set('#f8e3c7');
    bevelMat.metalness = 0.92;
    bevelMat.roughness = 0.24;

    const edgeMat = new THREE.LineBasicMaterial({
      color: '#e11d2e',
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });

    // Beveled circular obsidian studio plinth profile via LatheGeometry
    const plinthPts: THREE.Vector2[] = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(2.38, 0.0),
      new THREE.Vector2(2.38, 0.085),
      new THREE.Vector2(2.35, 0.12),
      new THREE.Vector2(2.29, 0.14),
      new THREE.Vector2(0.0, 0.14),
    ];
    const plinthGeo = new THREE.LatheGeometry(plinthPts, 72);
    plinthGeo.computeVertexNormals();

    const crimsonRingGeo = new THREE.RingGeometry(2.08, 2.135, 96);
    crimsonRingGeo.rotateX(-Math.PI / 2);

    const brassHairlineGeo = new THREE.RingGeometry(1.78, 1.795, 96);
    brassHairlineGeo.rotateX(-Math.PI / 2);

    const centerRecessGeo = new THREE.CylinderGeometry(1.77, 1.77, 0.004, 64);

    return {
      extrudeGeo,
      edgesGeo,
      capMat,
      bevelMat,
      edgeMat,
      plinthGeo,
      crimsonRingGeo,
      brassHairlineGeo,
      centerRecessGeo,
      plinthMat: shared.carbonPlinth,
      brassMat: shared.brushedBrass,
    };
  }, []);

  // Cleanly dispose geometries & cloned materials on unmount
  useEffect(() => {
    return () => {
      resources.extrudeGeo.dispose();
      resources.edgesGeo.dispose();
      resources.capMat.dispose();
      resources.bevelMat.dispose();
      resources.edgeMat.dispose();
      resources.plinthGeo.dispose();
      resources.crimsonRingGeo.dispose();
      resources.brassHairlineGeo.dispose();
      resources.centerRecessGeo.dispose();
    };
  }, [resources]);

  // Reset hover cursor cleanly if unmounted while hovered
  useEffect(() => {
    if (!hovered) return;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (dissolveProgress > 0.25) return;
    setHovered(true);
    setHoverLabel(activeZone === null ? 'XR Monogram · Start a Project' : 'XR Monogram');
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(false);
    setHoverLabel(null);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (dissolveProgress > 0.25) return;
    if (useWorldStore.getState().audioEnabled) {
      sound.setEnabled(true);
      sound.playUiClick();
    }
    if (onClick) {
      onClick();
    } else if (activeZone === null) {
      flyToZone('contact');
    }
  };

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const group = floatGroupRef.current;

    // Dissolve handoff opacity: fades cleanly over dissolveProgress 0.0 -> 0.35
    const solidOpacity =
      dissolveProgress <= 0.01
        ? 1
        : THREE.MathUtils.clamp(1 - (dissolveProgress - 0.01) / 0.34, 0, 1);

    const isTransparent = solidOpacity < 0.995;
    if (resources.capMat.transparent !== isTransparent) {
      resources.capMat.transparent = isTransparent;
      resources.capMat.needsUpdate = true;
    }
    if (resources.bevelMat.transparent !== isTransparent) {
      resources.bevelMat.transparent = isTransparent;
      resources.bevelMat.needsUpdate = true;
    }
    resources.capMat.opacity = solidOpacity;
    resources.capMat.depthWrite = solidOpacity > 0.65;
    resources.bevelMat.opacity = solidOpacity;
    resources.bevelMat.depthWrite = solidOpacity > 0.65;

    if (meshRef.current) {
      meshRef.current.visible = solidOpacity > 0.006;
    }
    if (edgesRef.current) {
      edgesRef.current.visible = solidOpacity > 0.006;
    }

    // Smooth hover transition
    const targetHover = hovered && solidOpacity > 0.2 ? 1 : 0;
    hoverAmountRef.current = THREE.MathUtils.damp(hoverAmountRef.current, targetHover, 6.5, delta);
    const h = hoverAmountRef.current;

    // Bevel glow & edge pinstripe color/opacity
    bevelEmissiveTmp.current.lerpColors(COLOR_BEVEL_EMISSIVE_IDLE, COLOR_BEVEL_EMISSIVE_HOVER, h);
    resources.bevelMat.emissive.copy(bevelEmissiveTmp.current);
    resources.bevelMat.emissiveIntensity = 0.14 + h * 0.42 + Math.sin(t * 1.4) * 0.025 * (reducedMotion ? 0 : 1);

    edgeColorTmp.current.lerpColors(COLOR_CRIMSON, COLOR_CREAM, h * 0.65);
    resources.edgeMat.color.copy(edgeColorTmp.current);
    resources.edgeMat.opacity = (0.34 + h * 0.56) * solidOpacity;

    // Plinth recessed crimson ring breathes gently
    if (plinthRingRef.current) {
      const pulse = reducedMotion ? 0 : Math.sin(t * 1.6) * 0.14;
      plinthRingRef.current.emissiveIntensity = 0.72 + pulse + h * 0.55 + dissolveProgress * 0.45;
    }

    // Parallax tilt + gentle breathing float (disabled under reducedMotion)
    if (group) {
      if (reducedMotion) {
        group.position.y = THREE.MathUtils.damp(group.position.y, BASE_FLOAT_Y, 6, delta);
        group.rotation.x = THREE.MathUtils.damp(group.rotation.x, 0, 6, delta);
        group.rotation.y = THREE.MathUtils.damp(group.rotation.y, 0, 6, delta);
      } else {
        const floatY = BASE_FLOAT_Y + Math.sin(t * 0.72) * 0.09;
        const targetRotY = state.pointer.x * 0.24 + Math.sin(t * 0.35) * 0.035;
        const targetRotX = -state.pointer.y * 0.14;

        group.position.y = THREE.MathUtils.damp(group.position.y, floatY, 4.2, delta);
        group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetRotX, 4.2, delta);
        group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetRotY, 4.2, delta);
      }

      const targetScale = 1 + h * 0.025;
      const nextScale = THREE.MathUtils.damp(group.scale.x, targetScale, 5.5, delta);
      group.scale.setScalar(nextScale);
    }
  });

  const materialPair = useMemo(
    () => [resources.capMat, resources.bevelMat],
    [resources.capMat, resources.bevelMat],
  );

  return (
    <group name="xr-monogram-hero">
      {/* Low beveled circular obsidian studio plinth at [0, 0, 0] */}
      <group position={[0, 0, 0]} name="monogram-plinth">
        <mesh
          geometry={resources.plinthGeo}
          material={resources.plinthMat}
          receiveShadow
          castShadow
        />
        {/* Recessed matte inner platform */}
        <mesh
          position={[0, 0.141, 0]}
          geometry={resources.centerRecessGeo}
          receiveShadow
        >
          <meshStandardMaterial color="#0b0b0e" roughness={0.58} metalness={0.28} />
        </mesh>
        {/* Hairline brushed-brass inlay circle */}
        <mesh
          position={[0, 0.1435, 0]}
          geometry={resources.brassHairlineGeo}
          material={resources.brassMat}
        />
        {/* Recessed Signal Crimson emissive light ring at y = 0.145 */}
        <mesh position={[0, 0.145, 0]} geometry={resources.crimsonRingGeo}>
          <meshStandardMaterial
            ref={plinthRingRef}
            color="#e11d2e"
            emissive="#e11d2e"
            emissiveIntensity={0.78}
            roughness={0.25}
            metalness={0.1}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Floating extruded metallic XR Monogram */}
      <group ref={floatGroupRef} position={[0, BASE_FLOAT_Y, 0]} name="monogram-float">
        <mesh
          ref={meshRef}
          geometry={resources.extrudeGeo}
          material={materialPair}
          castShadow
          receiveShadow
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
          onClick={handleClick}
        />
        <lineSegments
          ref={edgesRef}
          geometry={resources.edgesGeo}
          material={resources.edgeMat}
          raycast={() => null}
        />
      </group>
    </group>
  );
}

export default XRMonogram;
