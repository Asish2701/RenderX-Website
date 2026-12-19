export const energyVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uDistort;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying float vDisplacement;

  // Classic 3D simplex-style trigonometric displacement for silky 60fps performance
  float waveField(vec3 p, float t) {
    float w1 = sin(p.x * 2.4 + t * 1.4) * cos(p.y * 2.4 - t * 1.1);
    float w2 = sin(p.z * 3.1 + t * 0.9) * 0.5;
    float w3 = cos((p.x + p.y + p.z) * 1.8 - t * 1.6) * 0.35;
    return (w1 + w2 + w3) * 0.14;
  }

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);

    float disp = waveField(position, uTime) * uDistort;
    vDisplacement = disp;

    vec3 newPosition = position + normal * disp;
    vPosition = newPosition;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
  }
`;

export const energyFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  uniform float uNeonBoost;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying float vDisplacement;

  void main() {
    vec3 viewDir = normalize(vec3(0.0, 0.0, 1.0));
    float fresnel = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 2.4);

    float band = 0.5 + 0.5 * sin(vPosition.y * 3.0 + uTime * 1.2 + vDisplacement * 8.0);
    vec3 baseColor = mix(uColorA, uColorB, band);
    vec3 finalColor = mix(baseColor, uColorC, fresnel * 0.85);

    // Subtle scanline shimmer
    float scan = 0.94 + 0.06 * sin(vUv.y * 90.0 - uTime * 4.0);
    finalColor *= scan * (1.0 + fresnel * uNeonBoost);

    gl_FragColor = vec4(finalColor, 0.95);
  }
`;
