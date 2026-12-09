# Render modes

`index.html` loads `ribcage.glb` once, then loads `modes/<name>.js` for the selected mode
(`?mode=<name>`, the buttons top-right, or number keys). Add a mode by writing the file and adding
its name to `MODES` in `index.html`.

A mode is an ES module whose default export is called as:

```js
export default function ({ THREE, geometry, renderer, scene, camera }) {
  return {
    object,        // required: THREE.Object3D. Added to the group that tilts toward the pointer.
    update(t) {},  // optional: called every frame, t = ms since page load.
    render() {},   // optional: replaces renderer.render(scene, camera), e.g. for post-processing.
    resize(w, h) {}, // optional: called on switch and on window resize (CSS pixels).
    dispose() {},  // optional: free what you made. Do NOT dispose `geometry`: it is shared.
  };
}
```

- `geometry`: indexed BufferGeometry with `position` and `normal`, centred at the origin,
  about 20 units tall (y up), front of the body facing +z.
- The scene has no lights; add any you need inside `object`.
- The background is reset to `#0d0d0d` on every switch; a mode may change `scene.background`.
- Use only `three` and `three/addons/...` (three r170, vendored in `vendor/three/`; add any other addon you import there). No other files.

## Seeing a mode

```sh
tools/shot.sh <mode> [out.png] [yaw-radians] [time-ms]
```

Serves the repo on a temporary port, renders `?mode=<mode>&yaw=<yaw>&t=<ms>` in headless
Chromium (1200×900) and prints the PNG path plus any console errors. `yaw`/`t` freeze the
rotation and the time passed to `update(t)`, so animated modes can be checked at a given moment.
In a normal browser, `python3 -m http.server` in the repo root and open `/?mode=<mode>`.
