// farmer.js — Farmer Dale and his hungry eyes. He patrols the stage, chases the turkey the
// moment his vision cone catches it, and searches the last place he saw it when it slips away.
// The cone, the "!" and the "?" are drawn by render.js from the state kept here.

import { collide, lineBlocked } from './world.js';

export const FARMER_RADIUS = 19;
const CATCH_RANGE = 34;       // grab distance: a fair, escapable lunge
const GIVE_UP_AFTER = 2.6;    // seconds of searching before he goes back to patrolling

// A fresh farmer at a stage start, on patrol and none the wiser.
export function makeFarmer(stage) {
  return {
    x: stage.farmerStart.x, y: stage.farmerStart.y,
    facing: Math.PI / 2,
    mode: 'patrol',           // 'patrol' | 'chase' | 'search'
    waypoint: 0,
    lastSeen: null,           // {x, y} where the turkey vanished
    searchTimer: 0,
    seesTurkey: false,
    alertFlash: 0,            // seconds left of the "!" pop when he first spots the turkey
    stride: 0,                // animation phase for the boots
  };
}

// Can the farmer see the turkey right now? Inside the cone, in range, no wall between, not hidden.
export function farmerSees(farmer, turkey, stage) {
  if (turkey.hidden) return false;
  const dx = turkey.x - farmer.x;
  const dy = turkey.y - farmer.y;
  const dist = Math.hypot(dx, dy);
  if (dist > stage.visionRange) return false;
  if (dist > 46) {
    let diff = Math.atan2(dy, dx) - farmer.facing;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    if (Math.abs(diff) > stage.visionHalfAngle) return false;
  }
  return !lineBlocked(farmer.x, farmer.y, turkey.x, turkey.y, stage.walls);
}

// Walk toward a point at a speed, sliding along walls like the turkey does.
function walkToward(farmer, tx, ty, speed, dt, walls) {
  const dx = tx - farmer.x;
  const dy = ty - farmer.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 4) return true;
  farmer.facing = Math.atan2(dy, dx);
  const step = Math.min(dist, speed * dt);
  const next = collide(farmer.x + (dx / dist) * step, farmer.y + (dy / dist) * step, FARMER_RADIUS, walls);
  farmer.x = next.x;
  farmer.y = next.y;
  farmer.stride += dt * 9;
  return dist < 14;
}

// One AI step. Returns 'caught' when the farmer grabs the turkey, else null.
export function stepFarmer(farmer, turkey, stage, dt) {
  const sees = farmerSees(farmer, turkey, stage);
  if (sees && !farmer.seesTurkey) farmer.alertFlash = 0.7;
  farmer.seesTurkey = sees;
  if (farmer.alertFlash > 0) farmer.alertFlash -= dt;

  if (sees) {
    farmer.mode = 'chase';
    farmer.lastSeen = { x: turkey.x, y: turkey.y };
    farmer.searchTimer = 0;
  } else if (farmer.mode === 'chase') {
    farmer.mode = 'search';
    farmer.searchTimer = GIVE_UP_AFTER;
  }

  if (farmer.mode === 'chase') {
    walkToward(farmer, turkey.x, turkey.y, stage.farmerSpeed * 1.32, dt, stage.walls);
  } else if (farmer.mode === 'search') {
    farmer.searchTimer -= dt;
    if (farmer.lastSeen) {
      const arrived = walkToward(farmer, farmer.lastSeen.x, farmer.lastSeen.y, stage.farmerSpeed * 1.1, dt, stage.walls);
      if (arrived) farmer.facing += dt * 2.4; // looks around, scratching his head
    }
    if (farmer.searchTimer <= 0) farmer.mode = 'patrol';
  } else {
    const target = stage.farmerPatrol[farmer.waypoint % stage.farmerPatrol.length];
    if (walkToward(farmer, target.x, target.y, stage.farmerSpeed, dt, stage.walls)) {
      farmer.waypoint += 1;
    }
  }

  if (Math.hypot(turkey.x - farmer.x, turkey.y - farmer.y) < CATCH_RANGE && turkey.safeTimer <= 0) {
    return 'caught';
  }
  return null;
}
