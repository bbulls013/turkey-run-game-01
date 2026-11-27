// shots.js — deterministic screenshot poses. With ?shot=title|play|kitchen|end&seed=1 in the
// URL the game freezes into the exact scene each screenshot in screenshots/ shows, so the
// pictures are real renders of this code and can be re-taken identically at any time.

import { STAGES, stageState } from './world.js';
import { makeTurkey } from './turkey.js';
import { makeFarmer } from './farmer.js';

// Read the shot request from the page URL; null during normal play.
export function shotRequest() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return null;
  return { shot, seed: Number(params.get('seed') ?? 1) || 1 };
}

// Build the frozen game state for one named shot, or null for an unknown name.
export function poseForShot(name, buttons) {
  if (name === 'title') {
    return { screen: 'title', stageIndex: 0, stage: STAGES[0], state: stageState(STAGES[0]),
      turkey: makeTurkey(STAGES[0].turkeyStart), farmer: makeFarmer(STAGES[0]),
      score: 0, lives: 3, cornEaten: 0, banner: null, buttons };
  }
  if (name === 'play') {
    // Mid-run in the farmyard: turkey dashing for corn, farmer mid-chase, HUD showing progress.
    const stage = STAGES[0];
    const state = stageState(stage);
    state.corn[1].eaten = true;
    state.corn[7].eaten = true;
    const turkey = makeTurkey({ x: 470, y: 310 });
    turkey.facing = -0.5;
    turkey.dashing = true;
    turkey.stamina = 62;
    turkey.distance = 1840;
    turkey.waddle = 4.2;
    const farmer = makeFarmer(stage);
    farmer.x = 330;
    farmer.y = 380;
    farmer.facing = -0.55;
    farmer.mode = 'chase';
    farmer.seesTurkey = true;
    farmer.alertFlash = 0.5;
    return { screen: 'play', stageIndex: 0, stage, state, turkey, farmer,
      score: 340, lives: 2, cornEaten: 6, banner: null, buttons };
  }
  if (name === 'kitchen') {
    // The kitchen at its worst: oven glowing, both knives out, farmer searching.
    const stage = STAGES[2];
    const state = stageState(stage);
    state.knives[0].x = 420;
    state.knives[0].y = 300;
    state.knives[0].angle = 2.1;
    state.knives[1].x = 480;
    state.knives[1].y = 170;
    state.knives[1].angle = 4.4;
    state.corn[0].eaten = true;
    state.corn[3].eaten = true;
    const turkey = makeTurkey({ x: 250, y: 390 });
    turkey.facing = -0.9;
    turkey.distance = 5210;
    turkey.waddle = 7.7;
    const farmer = makeFarmer(stage);
    farmer.x = 610;
    farmer.y = 150;
    farmer.facing = 2.6;
    farmer.mode = 'search';
    return { screen: 'play', stageIndex: 2, stage, state, turkey, farmer,
      score: 980, lives: 2, cornEaten: 17, banner: null, buttons };
  }
  if (name === 'end') {
    // The escaped ending with a proud final score.
    const turkey = makeTurkey(STAGES[2].turkeyStart);
    turkey.distance = 6340;
    return { screen: 'escaped', stageIndex: 2, stage: STAGES[2], state: stageState(STAGES[2]),
      turkey, farmer: makeFarmer(STAGES[2]), score: 1470, lives: 2, cornEaten: 21, banner: null, buttons };
  }
  return null;
}
