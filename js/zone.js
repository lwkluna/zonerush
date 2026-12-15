import { ZONE_PHASES } from './data/weapons.js';

export class Zone {
  constructor(map) {
    this.cx = map.width / 2; this.cy = map.height / 2;
    this.startR = Math.hypot(this.cx, this.cy) + 50; // covers the whole map at start
    this.i = 0; this.t = ZONE_PHASES[0].waitTime;
    this.shrinking = false; this.done = false;
    this.radius = this.fromR = this.startR;
  }
  get phase() { return ZONE_PHASES[this.i]; }
  contains(x, y, margin = 0) { return Math.hypot(x - this.cx, y - this.cy) <= this.radius - margin; }
  get label() {
    if (this.done) return 'Final zone';
    return `${this.shrinking ? 'Zone closing' : 'Zone shrinks in'} ${Math.ceil(this.t)}s`;
  }
  update(dt, fighters) {
    if (!this.done) {
      this.t -= dt;
      const p = this.phase;
      if (!this.shrinking) {
        if (this.t <= 0) { this.shrinking = true; this.t = p.shrinkTime; this.fromR = this.radius; }
      } else {
        const k = 1 - Math.max(0, this.t) / p.shrinkTime;
        this.radius = this.fromR + (p.endRadius - this.fromR) * k;
        if (this.t <= 0) {
          this.radius = p.endRadius;
          if (this.i < ZONE_PHASES.length - 1) { this.i++; this.shrinking = false; this.t = this.phase.waitTime; }
          else this.done = true;
        }
      }
    }
    for (const f of fighters) if (f.alive && !this.contains(f.x, f.y)) f.damage(this.phase.damagePerSec * dt);
  }
}
