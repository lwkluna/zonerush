import { WEAPONS } from './data/weapons.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Used for both the human player and bots.
export class Fighter {
  constructor(x, y, weaponId, isBot = false) {
    Object.assign(this, {
      x, y, r: 16, angle: 0, hp: 100, shield: 50, alive: true, isBot,
      speed: isBot ? 170 : 230, fireMul: isBot ? 1.8 : 1,
      lastShot: 0, reloading: false, reloadEnd: 0
    });
    this.setWeapon(weaponId);
  }
  setWeapon(id) {
    this.weapon = WEAPONS[id];
    this.ammo = this.weapon.magSize;
    this.reloading = false;
  }
  move(dx, dy, dt, walls, map) {
    if (dx || dy) {
      const s = this.speed * dt / Math.hypot(dx, dy);
      this.x += dx * s; this.resolve(walls);
      this.y += dy * s; this.resolve(walls);
    }
    this.x = clamp(this.x, this.r, map.width - this.r);
    this.y = clamp(this.y, this.r, map.height - this.r);
  }
  resolve(walls) {
    for (const w of walls) {
      const cx = clamp(this.x, w.x, w.x + w.w), cy = clamp(this.y, w.y, w.y + w.h);
      const ox = this.x - cx, oy = this.y - cy, d = Math.hypot(ox, oy);
      if (d < this.r) {
        if (d > 0) { this.x += ox / d * (this.r - d); this.y += oy / d * (this.r - d); }
        else this.x = w.x - this.r;
      }
    }
  }
  update(now) {
    if (this.reloading && now >= this.reloadEnd) { this.ammo = this.weapon.magSize; this.reloading = false; }
  }
  reload(now) {
    if (!this.reloading && this.ammo < this.weapon.magSize) {
      this.reloading = true; this.reloadEnd = now + this.weapon.reloadTime;
    }
  }
  shoot(bullets, now) {
    if (this.reloading) return;
    if (this.ammo <= 0) { this.reload(now); return; }
    if (now - this.lastShot < this.weapon.fireRate * this.fireMul) return;
    this.lastShot = now; this.ammo--;
    const a = this.angle + (Math.random() - 0.5) * 2 * this.weapon.spread;
    bullets.spawn(this.x + Math.cos(a) * (this.r + 4), this.y + Math.sin(a) * (this.r + 4), a, this.weapon, this);
  }
  damage(n) {
    const a = Math.min(this.shield, n);
    this.shield -= a; this.hp -= n - a;
    if (this.hp <= 0) { this.hp = 0; this.alive = false; }
  }
}
