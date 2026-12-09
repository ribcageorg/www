// Silhouette only: a background-coloured body inside a thin light offset hull.
export default function ({ THREE, geometry }) {
  const fill = new THREE.MeshBasicMaterial({ color: 0x0d0d0d });
  const outline = new THREE.MeshBasicMaterial({ color: 0xe8e2d4, side: THREE.BackSide });
  const hull = geometry.clone();
  const p = hull.attributes.position, n = hull.attributes.normal;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * 0.025, p.getY(i) + n.getY(i) * 0.025, p.getZ(i) + n.getZ(i) * 0.025);
  const object = new THREE.Group();
  object.add(new THREE.Mesh(geometry, fill), new THREE.Mesh(hull, outline));
  return { object, dispose() { hull.dispose(); fill.dispose(); outline.dispose(); } };
}
