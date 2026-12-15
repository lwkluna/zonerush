import { Fighter } from './player.js';
const rnd = (a, b) => a + Math.random() * (b - a);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

export function spawnBots(points, n) {
  return points.slice(0, n).map(p => {
    const b = new Fighter(p.x, p.y, Math.random() < 0.5 ? 'rifle' : 'pistol', true);
    Object.assign(b, { wx: p.x, wy: p.y, wt: 0, strafe: 1, st: 0 });
    return b;
  });
}

function hasLOS(a, b, walls) {
  const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 12);
  for (let i = 1; i < n; i++) {
    const x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n;
    if (walls.some(w => x > w.x && x < w.x + w.w && y > w.y && y < w.y + w.h)) return false;
  }
  return true;
}

// ctx: { fighters, walls, map, zone, bullets }
export function updateBot(b, dt, now, ctx) {
  b.update(now);
  const { zone, walls, map } = ctx;
  let tgt = null, best = 500;
  for (const o of ctx.fighters) {
    if (o === b || !o.alive) continue;
    const d = Math.hypot(o.x - b.x, o.y - b.y);
    if (d < best && hasLOS(b, o, walls)) { best = d; tgt = o; }
  }
  let mx = 0, my = 0, desired = b.angle;

  if (!zone.contains(b.x, b.y, 120)) {                 // 1. flee the zone
    desired = Math.atan2(zone.cy - b.y, zone.cx - b.x);
    mx = Math.cos(desired); my = Math.sin(desired);
    if (tgt) desired = Math.atan2(tgt.y - b.y, tgt.x - b.x);
  } else if (tgt) {                                    // 2. fight
    desired = Math.atan2(tgt.y - b.y, tgt.x - b.x);
    b.st -= dt;
    if (b.st <= 0) { b.strafe = Math.random() < 0.5 ? -1 : 1; b.st = rnd(0.6, 1.5); }
    const fwd = best > 260 ? 1 : best < 140 ? -1 : 0;
    mx = Math.cos(desired) * fwd - Math.sin(desired) * b.strafe * 0.8;
    my = Math.sin(desired) * fwd + Math.cos(desired) * b.strafe * 0.8;
  } else {                                             // 3. wander
    b.wt -= dt;
    if (b.wt <= 0 || Math.hypot(b.wx - b.x, b.wy - b.y) < 30) {
      const a = rnd(0, Math.PI * 2), r = rnd(0, Math.max(100, zone.radius - 150));
      b.wx = Math.max(60, Math.min(map.width - 60, zone.cx + Math.cos(a) * r));
      b.wy = Math.max(60, Math.min(map.height - 60, zone.cy + Math.sin(a) * r));
      b.wt = rnd(2, 4);
    }
    desired = Math.atan2(b.wy - b.y, b.wx - b.x);
    mx = Math.cos(desired); my = Math.sin(desired);
  }

  const diff = wrap(desired - b.angle);
  b.angle += Math.max(-4 * dt, Math.min(4 * dt, diff));   // limited turn speed
  const px = b.x, py = b.y;
  b.move(mx, my, dt, walls, map);
  if (Math.hypot(b.x - px, b.y - py) < b.speed * dt * 0.3 && (mx || my)) b.wt = 0; // stuck: new waypoint
  if (tgt && Math.abs(diff) < 0.12) b.shoot(ctx.bullets, now);
}
