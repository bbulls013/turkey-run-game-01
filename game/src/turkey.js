// turkey.js — the player: a plump escape-artist turkey with a dash, a stamina bar and a
// talent for vanishing into hay bales.

import { collide } from './world.js';

export const TURKEY_RADIUS = 17;
const WALK_SPEED = 178;      // pixels per second, a brisk waddle
const DASH_SPEED = 330;      // the panicked sprint
const STAMINA_MAX = 100;
const DASH_DRAIN = 42;       // stamina per second while dashing
const STAMINA_REGEN = 26;    // stamina per second while not dashing

// A fresh turkey at a stage start: full stamina, facing right, very motivated.
export function makeTurkey(start) {
  return {
    x: start.x, y: start.y,
    vx: 0, vy: 0,
    facing: 0,               // radians, for the beak and the tail fan
    stamina: STAMINA_MAX,
    dashing: false,
    hidden: false,           // standing inside a hay bale
    hurtFlash: 0,            // seconds left of the red "ouch" flash
    safeTimer: 0,            // brief mercy invulnerability after losing a life
    distance: 0,             // total pixels waddled this run (the HUD distance)
    waddle: 0,               // animation phase for the bob and wing flap
  };
}

// Move the turkey one step. `move` is a unit-ish vector from input.js; dash burns stamina.
export function stepTurkey(turkey, move, dashHeld, dt, walls, hay) {
  const moving = move.x !== 0 || move.y !== 0;
  const canDash = dashHeld && moving && turkey.stamina > 1;
  turkey.dashing = canDash;
  if (canDash) turkey.stamina = Math.max(0, turkey.stamina - DASH_DRAIN * dt);
  else turkey.stamina = Math.min(STAMINA_MAX, turkey.stamina + STAMINA_REGEN * dt);

  const speed = canDash ? DASH_SPEED : WALK_SPEED;
  const len = Math.hypot(move.x, move.y) || 1;
  turkey.vx = (move.x / len) * speed;
  turkey.vy = (move.y / len) * speed;
  if (moving) turkey.facing = Math.atan2(move.y, move.x);

  const before = { x: turkey.x, y: turkey.y };
  const next = collide(turkey.x + turkey.vx * dt, turkey.y + turkey.vy * dt, TURKEY_RADIUS, walls);
  turkey.x = next.x;
  turkey.y = next.y;
  turkey.distance += Math.hypot(turkey.x - before.x, turkey.y - before.y);
  turkey.waddle += dt * (canDash ? 18 : moving ? 11 : 3);

  // Inside a hay bale the turkey is invisible to the farmer (but must hold still to stay so).
  turkey.hidden = hay.some(
    (bale) => turkey.x > bale.x && turkey.x < bale.x + bale.w && turkey.y > bale.y && turkey.y < bale.y + bale.h,
  );
  if (turkey.hurtFlash > 0) turkey.hurtFlash -= dt;
  if (turkey.safeTimer > 0) turkey.safeTimer -= dt;
  return turkey;
}

// Eat any corn within beak's reach; returns how many cobs were eaten this step.
export function eatCorn(turkey, corn) {
  let eaten = 0;
  for (const cob of corn) {
    if (cob.eaten) continue;
    if (Math.hypot(turkey.x - cob.x, turkey.y - cob.y) < TURKEY_RADIUS + 13) {
      cob.eaten = true;
      eaten += 1;
    }
  }
  return eaten;
}
