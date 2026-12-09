// 1-bit dither: shade the bone into a low-res target, then threshold its luminance against a
// Bayer 4x4 matrix and blow each texel up into a chunky black/off-white pixel.
export default function ({ THREE, geometry, renderer, scene, camera }) {
  const PX = 3; // screen pixels (CSS) per dither pixel
  const bone = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const object = new THREE.Group();
  const sun = new THREE.DirectionalLight(0xffffff, 2.1);
  sun.position.set(-10, 8, 10);
  object.add(new THREE.AmbientLight(0xffffff, 0.04), sun, new THREE.Mesh(geometry, bone));

  const rt = new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { src: { value: rt.texture }, size: { value: new THREE.Vector2(1, 1) }, px: { value: PX } },
    vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `
      uniform sampler2D src; uniform vec2 size; uniform float px;
      const float B[16] = float[16](0.,8.,2.,10., 12.,4.,14.,6., 3.,11.,1.,9., 15.,7.,13.,5.);
      void main() {
        vec2 cell = floor(gl_FragCoord.xy / px);
        float lum = dot(texture2D(src, (cell + 0.5) / size).rgb, vec3(0.299, 0.587, 0.114));
        lum = smoothstep(0.15, 0.95, pow(lum, 1.0 / 2.2)); // perceptual; the floor keeps the background solid black
        ivec2 b = ivec2(mod(cell, 4.0));
        float on = step((B[b.y * 4 + b.x] + 0.5) / 16.0, lum);
        gl_FragColor = vec4(mix(vec3(0.051), vec3(0.91, 0.886, 0.831), on), 1.0);
      }`,
  }));
  const ortho = new THREE.Camera();

  return {
    object,
    render() {
      renderer.setRenderTarget(rt);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(quad, ortho);
    },
    resize(w, h) {
      const pr = renderer.getPixelRatio(), u = quad.material.uniforms;
      u.px.value = PX * pr;
      u.size.value.set(Math.ceil(w / PX), Math.ceil(h / PX));
      rt.setSize(u.size.value.x, u.size.value.y);
    },
    dispose() {
      renderer.setRenderTarget(null);
      rt.dispose(); bone.dispose(); quad.geometry.dispose(); quad.material.dispose();
    },
  };
}
