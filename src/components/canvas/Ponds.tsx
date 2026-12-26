'use client';

import { useMemo, useEffect } from 'react';
import * as T from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { useFrame } from '@react-three/fiber';
import { ponds } from '@/lib/garden';
import { useSceneStore } from '@/store/useSceneStore';

// One planar reflection pass for both ponds. UV radius describes the sloping basin.
const shader = {
  name: 'GardenWater',
  uniforms: {
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    color: { value: null },
    seconds: { value: 0 },
    light: { value: 1 },
  },
  vertexShader: `
    uniform mat4 textureMatrix;
    varying vec4 mirror;
    varying vec3 world;
    varying vec2 basin;
    void main(){
      basin=uv*2.-1.;
      world=(modelMatrix*vec4(position,1.)).xyz;
      mirror=textureMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
  fragmentShader: `
    varying vec4 mirror;
    varying vec3 world;
    varying vec2 basin;
    uniform sampler2D tDiffuse;
    uniform float seconds,light;
    void main(){
      float t=seconds;
      vec2 p=world.xz;
      vec2 slope=vec2(0.);
      vec2 dir=vec2(.83,.56);
      float k=4.8;
      for(int i=0;i<7;i++){
        float phase=k*dot(p,dir)+t*sqrt(9.81*k)*.39;
        float amp=.033*exp(-float(i)*.18)/(1.+fwidth(phase)*.38);
        slope+=dir*cos(phase+.8*sin(dot(p,dir.yx)*2.+t))*amp;
        dir=mat2(-.737,.676,-.676,-.737)*dir;
        k*=1.57;
      }
      vec3 n=normalize(vec3(slope.x,1.,slope.y));
      vec3 v=normalize(cameraPosition-world);
      float nv=clamp(dot(n,v),0.,1.);
      float fresnel=.02037+.97963*pow(1.-nv,5.);
      float depth=1.85*(1.-smoothstep(.24,1.,length(basin)));
      vec3 trans=exp(-vec3(1.6,.72,.56)*depth/max(.4,nv));
      vec3 bed=mix(vec3(.018,.087,.089),vec3(.22,.24,.16),trans);
      vec2 q=mirror.xy/mirror.w+slope*vec2(.05,.13);
      vec3 sky=texture2D(tDiffuse,clamp(q,.001,.999)).rgb;
      vec3 h=normalize(v+normalize(vec3(-.8,.4,-.53)));
      float sun=pow(max(dot(h,n),0.),440.)*3.5;
      vec3 water=mix(bed*light,sky,fresnel)+sun*vec3(1.,.62,.28)*light;
      gl_FragColor=vec4(water*mix(.38,1.,smoothstep(0.,.04,depth)),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export default function Ponds({ mobile, still }: { mobile: boolean; still: boolean }) {
  const mode = useSceneStore((s) => s.timeOfDay);
  const water = useMemo(() => {
    const geo = mergeGeometries(
      ponds.map(([x, z, r]) => new T.CircleGeometry(r + 0.06, 128).translate(x, -z, 0)),
    );
    const size = mobile ? 384 : 576;
    const mesh = new Reflector(geo, {
      shader,
      textureWidth: size,
      textureHeight: size,
      multisample: 0,
      clipBias: 0.0001,
    });
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = -0.065;
    // Reuse reflections while the camera is stationary. Ripple normals still animate every frame.
    const draw = mesh.onBeforeRender;
    const last = new T.Matrix4();
    const frustum = new T.Frustum(),
      matrix = new T.Matrix4();
    const surfaces = ponds.map(
      ([x, z, r]) => new T.Box3(new T.Vector3(x - r, -0.1, z - r), new T.Vector3(x + r, 0, z + r)),
    );
    let stamp = -Infinity;
    mesh.onBeforeRender = function (...args) {
      const camera = args[2];
      const now = performance.now();
      if (now - stamp < 42 || (now - stamp < 300 && last.equals(camera.matrixWorld))) return;
      frustum.setFromProjectionMatrix(
        matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
      );
      if (!surfaces.some((b) => frustum.intersectsBox(b))) return;
      stamp = now;
      last.copy(camera.matrixWorld);
      draw.apply(this, args);
    };
    return mesh;
  }, [mobile]);
  useFrame(({ clock }) => {
    const u = (water.material as T.ShaderMaterial).uniforms;
    u.seconds.value = still ? 0 : clock.elapsedTime;
    u.light.value = mode === 'night' ? 0.08 : mode === 'golden' ? 0.72 : 1;
  });
  useEffect(
    () => () => {
      water.geometry.dispose();
      water.dispose();
    },
    [water],
  );
  return <primitive object={water} />;
}
