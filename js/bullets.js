export class Bullets {
  constructor() { this.list = []; }
  spawn(x, y, angle, weapon, owner) {
    this.list.push({ x, y, vx: Math.cos(angle) * weapon.bulletSpeed, vy: Math.sin(angle) * weapon.bulletSpeed,
      damage: weapon.damage, color: weapon.color, owner, life: 1.2 });
  }
  update(dt, walls, fighters) {
    for (const b of this.list) {
      b.life -= dt;
      const steps = Math.ceil(Math.hypot(b.vx, b.vy) * dt / 8);
      for (let i = 0; i < steps && b.life > 0; i++) {
        b.x += b.vx * dt / steps; b.y += b.vy * dt / steps;
        if (walls.some(w => b.x > w.x && b.x < w.x + w.w && b.y > w.y && b.y < w.y + w.h)) { b.life = 0; break; }
        for (const f of fighters) {
          if (f.alive && f !== b.owner && Math.hypot(f.x - b.x, f.y - b.y) < f.r) {
            f.damage(b.damage); b.life = 0; break;
          }
        }
      }
    }
    this.list = this.list.filter(b => b.life > 0);
  }
}
