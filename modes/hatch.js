// Scratchboard engraving in the line-mode palette: dark bone, light strokes. Diffuse light from a fixed direction
// picks how many screen-space hatch layers cover each pixel (shadow = blank, mid = single hatch, lit = cross-hatch),
// so it reads as light falling on bone rather than a negative; an offset hull draws the light outline.
export default function ({ THREE, geometry }) {
  const BG = 0x0d0d0d, INK = 0xe8e2d4;
  const hatch = new THREE.ShaderMaterial({
    uniforms: { bg: { value: new THREE.Color(BG) }, ink: { value: new THREE.Color(INK) } },
    vertexShader: `
      varying vec3 vN;
      void main() {
        vN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 bg, ink;
      varying vec3 vN;
      // 1 on a line of the hatch family at angle a, spacing s px; w = line half-width in [0,0.5]
      float lines(float a, float s, float w) {
        float d = abs(fract(dot(gl_FragCoord.xy, vec2(cos(a), sin(a))) / s) - 0.5);
        return 1.0 - smoothstep(w - 0.08, w + 0.08, 0.5 - d);
      }
      void main() {
        vec3 n = normalize(vN);
        float tone = clamp(max(dot(n, normalize(vec3(-0.5, 0.7, 0.6))), 0.0) * 1.1, 0.0, 1.0);
        float rim = 1.0 - abs(n.z); // darken grazing angles so forms turn away into shadow
        tone *= 1.0 - 0.5 * rim * rim;
        float k = 0.0;
        k = max(k, lines(0.785, 5.0, 0.14) * step(0.25, tone));
        k = max(k, lines(-0.785, 5.0, 0.14) * step(0.62, tone));
        k = max(k, lines(0.0, 4.0, 0.14) * step(0.88, tone));
        gl_FragColor = vec4(mix(bg, ink, k), 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const outline = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });

  const hull = geometry.clone();
  const p = hull.attributes.position, n = hull.attributes.normal;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * 0.04, p.getY(i) + n.getY(i) * 0.04, p.getZ(i) + n.getZ(i) * 0.04);

  const object = new THREE.Group();
  object.add(new THREE.Mesh(geometry, hatch), new THREE.Mesh(hull, outline));

  return {
    object,
    dispose() { hull.dispose(); hatch.dispose(); outline.dispose(); },
  };
}
