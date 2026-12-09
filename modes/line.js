// Line art: background-coloured fill hides lines behind, a light offset hull draws the silhouette,
// and crease edges draw the inner detail.
export default function ({ THREE, geometry }) {
  const BG = 0x0d0d0d, INK = 0xe8e2d4;
  const fill = new THREE.MeshBasicMaterial({ color: BG, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const outline = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  const lines = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.55 });

  const hull = geometry.clone();
  const p = hull.attributes.position, n = hull.attributes.normal;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * 0.04, p.getY(i) + n.getY(i) * 0.04, p.getZ(i) + n.getZ(i) * 0.04);
  const edges = new THREE.EdgesGeometry(geometry, 35);

  const object = new THREE.Group();
  object.add(new THREE.Mesh(geometry, fill), new THREE.Mesh(hull, outline), new THREE.LineSegments(edges, lines));

  return {
    object,
    dispose() { hull.dispose(); edges.dispose(); fill.dispose(); outline.dispose(); lines.dispose(); },
  };
}
