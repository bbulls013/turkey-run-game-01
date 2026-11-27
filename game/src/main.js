// main.js — Gobble Dash: The Great Thanksgiving Escape. The game loop and the screen state
// machine (title → play → caught/escaped, with stage banners between the farmyard, the barn
// and the kitchen). Rules: reach the ESCAPE gate in each stage, eat corn for score, keep your
// 3 lives. Farmer Dale, the carving knives and the oven each cost a life on contact, with a
// short mercy window after every hit so a narrow escape stays fair.

import { STAGES, VIEW, stageState } from './world.js';
import { makeTurkey, stepTurkey, eatCorn } from './turkey.js';
import { makeFarmer, stepFarmer } from './farmer.js';
import { stepKnives, hazardHit } from './hazards.js';
import { attachInput, moveVector, dashHeld, consumeClick, consumeConfirm, hitButton } from './input.js';
import { drawWorld, drawTitle, drawEscaped, drawCaught } from './render.js';
import { drawHud, drawBanner } from './hud.js';
import { wakeAudio, gobble, cornBlip, alarm, thud, dashWhoosh, fanfare, sadTrombone } from './audio.js';
import { shotRequest, poseForShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

// Menu buttons in canvas coordinates; input.js hit-tests clicks against these same rects.
const BUTTONS = {
  start: { x: VIEW.width / 2 - 170, y: 428, w: 340, h: 56 },
  again: { x: VIEW.width / 2 - 140, y: 448, w: 280, h: 56 },
};

const CORN_POINTS = 25;
const STAGE_POINTS = 200;
const LIFE_BONUS = 150;
const MERCY_SECONDS = 1.6;
const BANNER_SECONDS = 2.4;

let game = null;
let wasDashing = false;
let wasSeen = false;

// A brand-new run: stage 1, three lives, no score, banner up.
function newRun() {
  const stage = STAGES[0];
  return {
    screen: 'play',
    stageIndex: 0,
    stage,
    state: stageState(stage),
    turkey: makeTurkey(stage.turkeyStart),
    farmer: makeFarmer(stage),
    score: 0,
    lives: 3,
    cornEaten: 0,
    banner: { title: stage.name, subtitle: stage.tagline, until: performance.now() / 1000 + BANNER_SECONDS },
    buttons: BUTTONS,
  };
}

// Move to the next stage, keeping score, lives and total distance; or finish the escape.
function nextStage() {
  game.score += STAGE_POINTS;
  if (game.stageIndex + 1 >= STAGES.length) {
    game.score += game.lives * LIFE_BONUS;
    game.screen = 'escaped';
    fanfare();
    announce('You escaped! Final score ' + game.score);
    return;
  }
  game.stageIndex += 1;
  game.stage = STAGES[game.stageIndex];
  game.state = stageState(game.stage);
  const distance = game.turkey.distance;
  game.turkey = makeTurkey(game.stage.turkeyStart);
  game.turkey.distance = distance;
  game.farmer = makeFarmer(game.stage);
  game.banner = { title: game.stage.name, subtitle: game.stage.tagline, until: performance.now() / 1000 + BANNER_SECONDS };
  fanfare();
  gobble();
  announce(game.stage.name);
}

// Lose one life to `cause`; back to the stage start with mercy time, or the dinner table.
function loseLife(cause) {
  game.lives -= 1;
  thud();
  if (game.lives <= 0) {
    game.screen = 'caught';
    sadTrombone();
    announce('Caught! Score ' + game.score);
    return;
  }
  const distance = game.turkey.distance;
  game.turkey = makeTurkey(game.stage.turkeyStart);
  game.turkey.distance = distance;
  game.turkey.hurtFlash = 0.5;
  game.turkey.safeTimer = MERCY_SECONDS;
  game.farmer = makeFarmer(game.stage);
  const words = { farmer: 'Farmer Dale grabbed you!', knife: 'Nicked by the carving knife!', oven: 'Singed by the oven!' };
  game.banner = { title: words[cause] ?? 'Ouch!', subtitle: `${game.lives} ${game.lives === 1 ? 'life' : 'lives'} left — back to the start!`, until: performance.now() / 1000 + 1.8 };
  announce(words[cause] ?? 'Ouch!');
}

// Screen-reader status updates for stage changes and endings.
function announce(text) {
  if (statusLine) statusLine.textContent = text;
}

// One fixed-ish step of play: turkey, farmer, knives, pickups, hazards, the gate.
function stepPlay(dt) {
  const move = moveVector(game.turkey);
  const dash = dashHeld();
  stepTurkey(game.turkey, move, dash, dt, game.stage.walls, game.stage.hay);
  if (game.turkey.dashing && !wasDashing) { dashWhoosh(); gobble(); }
  wasDashing = game.turkey.dashing;

  const eaten = eatCorn(game.turkey, game.state.corn);
  if (eaten > 0) {
    game.cornEaten += eaten;
    game.score += eaten * CORN_POINTS;
    cornBlip();
  }

  stepKnives(game.state.knives, dt);
  const caught = stepFarmer(game.farmer, game.turkey, game.stage, dt);
  if (game.farmer.seesTurkey && !wasSeen) alarm();
  wasSeen = game.farmer.seesTurkey;
  if (caught === 'caught') { loseLife('farmer'); return; }

  const hit = hazardHit(game.turkey, game.state.knives, game.stage.ovens);
  if (hit) { loseLife(hit); return; }

  const gate = game.stage.gate;
  const t = game.turkey;
  if (t.x > gate.x && t.x < gate.x + gate.w && t.y > gate.y && t.y < gate.y + gate.h) nextStage();
}

// Draw whichever screen is current, with the HUD over play.
function draw(now) {
  if (game.screen === 'title') {
    drawTitle(ctx, game, now);
  } else if (game.screen === 'escaped') {
    drawEscaped(ctx, game, now);
  } else if (game.screen === 'caught') {
    drawCaught(ctx, game, now);
  } else {
    drawWorld(ctx, game, now);
    drawHud(ctx, game);
    if (game.banner && now < game.banner.until) drawBanner(ctx, game.banner.title, game.banner.subtitle);
  }
}

// Menu clicks and Enter presses: start from the title, restart from either ending.
function stepMenus() {
  const click = consumeClick();
  const confirm = consumeConfirm();
  if (click) wakeAudio();
  if (game.screen === 'title' && (hitButton(click, BUTTONS.start) || confirm)) {
    wakeAudio();
    gobble();
    game = newRun();
  } else if ((game.screen === 'escaped' || game.screen === 'caught') && (hitButton(click, BUTTONS.again) || confirm)) {
    wakeAudio();
    game = newRun();
  }
}

// Boot: a frozen screenshot pose when ?shot= asks for one, otherwise the title screen.
attachInput(canvas, VIEW);
const shot = shotRequest();
if (shot) {
  game = poseForShot(shot.shot, BUTTONS) ?? { ...newRun(), screen: 'title' };
  draw(12.5);
} else {
  game = { ...newRun(), screen: 'title', banner: null };
  let last = performance.now();
  const frame = (nowMs) => {
    const dt = Math.min(0.033, (nowMs - last) / 1000);
    last = nowMs;
    stepMenus();
    if (game.screen === 'play') stepPlay(dt);
    draw(nowMs / 1000);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
