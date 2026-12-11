const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

// A body is centered in its gutter. Its entire silhouette, including its rings,
// fits inside width/height even while it moves away from a nearby pointer.
export function skyOffset(lane, width, height, point, viewportHeight) {
  if (!point) return { x:0, y:0 };
  const dx = lane.left + lane.width / 2 - point.x;
  const dy = lane.top + height / 2 - point.y;
  const distance = Math.hypot(dx, dy);
  const reach = 95 + width * .7;
  if (distance >= reach) return { x:0, y:0 };
  const force = (1 - distance / reach) ** 2;
  const room = Math.max(0, (lane.width - width) / 2 - 1);
  // A diagonal escape remains visible even in the narrow margins on small laptops.
  const bias = Math.abs(dy) < 12 ? Math.sign(dy || -1) * (12 - Math.abs(dy)) : 0;
  const norm = Math.hypot(dx, dy + bias) || 1;
  return {
    x:clamp(dx / norm * force * 46, -room, room),
    y:clamp((dy + bias) / norm * force * 64, -Math.max(0,lane.top-10), Math.max(0,viewportHeight-lane.top-height-10))
  };
}
