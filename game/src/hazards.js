// hazards.js — the kitchenware that wants the turkey served: carving knives that patrol
// their lanes spinning, and the oven, whose heat hurts a turkey that loiters too close.

import { circleHitsRect } from './world.js';
import { TURKEY_RADIUS } from './turkey.js';

export const KNIFE_RADIUS = 15;
export const OVEN_HEAT = 26; // pixels of hot air around the oven box

// Slide every knife along its two-point lane, bouncing at the ends, blade spinning.
export function stepKnives(knives, dt) {
  for (const knife of knives) {
    const target = knife.path[knife.target];
    const dx = target.x - knife.x;
    const dy = target.y - knife.y;
    const dist = Math.hypot(dx, dy);
    const step = knife.speed * dt;
    if (dist <= step) {
      knife.x = target.x;
      knife.y = target.y;
      knife.target = (knife.target + 1) % knife.path.length;
    } else {
      knife.x += (dx / dist) * step;
      knife.y += (dy / dist) * step;
    }
    knife.angle += knife.spin * dt;
  }
}

// The first hazard touching the turkey this step: 'knife', 'oven', or null. Mercy time applies.
export function hazardHit(turkey, knives, ovens) {
  if (turkey.safeTimer > 0) return null;
  for (const knife of knives) {
    if (Math.hypot(turkey.x - knife.x, turkey.y - knife.y) < TURKEY_RADIUS + KNIFE_RADIUS - 4) {
      return 'knife';
    }
  }
  for (const oven of ovens) {
    const hot = { x: oven.x - OVEN_HEAT, y: oven.y - OVEN_HEAT, w: oven.w + OVEN_HEAT * 2, h: oven.h + OVEN_HEAT * 2 };
    if (circleHitsRect(turkey.x, turkey.y, TURKEY_RADIUS - 4, hot)) return 'oven';
  }
  return null;
}
