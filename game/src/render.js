// render.js — all of Gobble Dash's canvas art, drawn fresh every frame with plain 2D paths:
// the autumn farmyard, the barn, the kitchen, a waddling turkey with a tail fan, Farmer Dale
// with his vision cone, corn, hay bales, the oven and the spinning carving knives. The title
// and end screens live here too, so screenshots show exactly what the player sees.

import { VIEW } from './world.js';
import { drawButton, panel } from './hud.js';
import { OVEN_HEAT } from './hazards.js';

// The floor: two-tone planks or tiles with scattered leaves, seeded so it never flickers.
export function drawFloor(ctx, stage, stageIndex) {
  ctx.fillStyle = stage.floor;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = stage.floorDark;
  const tile = stageIndex === 2 ? 60 : 48;
  for (let y = 0; y < VIEW.height / tile; y++) {
    for (let x = 0; x < VIEW.width / tile; x++) {
      if ((x + y) % 2 === 0) ctx.fillRect(x * tile, y * tile, tile, tile);
    }
  }
  // Deterministic leaf scatter (same every frame: a tiny LCG, not Math.random).
  let seed = 1234 + stageIndex * 777;
  const next = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const leafColors = ['#d97b2f', '#c24e2e', '#e0a83c', '#a83e22'];
  for (let i = 0; i < 46; i++) {
    const x = next() * VIEW.width;
    const y = next() * VIEW.height;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(next() * Math.PI * 2);
    ctx.fillStyle = leafColors[i % leafColors.length];
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// Walls drawn as fences in the yard, stalls in the barn, counters in the kitchen.
export function drawWalls(ctx, stage, stageIndex) {
  for (const wall of stage.walls) {
    ctx.fillStyle = stage.wallFill;
    ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
    ctx.fillStyle = stage.wallTop;
    ctx.fillRect(wall.x, wall.y, wall.w, Math.min(7, wall.h));
    ctx.strokeStyle = 'rgba(40,20,5,0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(wall.x + 1, wall.y + 1, wall.w - 2, wall.h - 2);
    if (stageIndex === 0) {
      // Fence posts along the top edge.
      ctx.fillStyle = '#6e4520';
      const posts = Math.max(2, Math.round(wall.w / 34));
      for (let i = 0; i <= posts; i++) {
        ctx.fillRect(wall.x + (wall.w / posts) * i - 3, wall.y - 5, 6, 12);
      }
    }
  }
}

// The escape gate: a glowing green doorway with a bouncing arrow. Reach it to clear the stage.
export function drawGate(ctx, gate, time) {
  const pulse = 0.75 + Math.sin(time * 4) * 0.25;
  ctx.save();
  ctx.fillStyle = `rgba(80,220,110,${0.35 * pulse})`;
  ctx.fillRect(gate.x - 8, gate.y - 8, gate.w + 16, gate.h + 16);
  ctx.fillStyle = '#2e8b45';
  ctx.fillRect(gate.x, gate.y, gate.w, gate.h);
  ctx.strokeStyle = '#d9ffd9';
  ctx.lineWidth = 3;
  ctx.strokeRect(gate.x + 2, gate.y + 2, gate.w - 4, gate.h - 4);
  ctx.fillStyle = '#eaffea';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('ESCAPE', gate.x + gate.w / 2, gate.y + 26);
  const bob = Math.sin(time * 5) * 4;
  ctx.beginPath();
  ctx.moveTo(gate.x + gate.w / 2 - 9, gate.y + 36 + bob);
  ctx.lineTo(gate.x + gate.w / 2 + 9, gate.y + 36 + bob);
  ctx.lineTo(gate.x + gate.w / 2, gate.y + 50 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// A golden corn cob with a green husk, gently bobbing so it reads as a pickup.
export function drawCorn(ctx, cob, time) {
  const bob = Math.sin(time * 3 + cob.x) * 2.5;
  ctx.save();
  ctx.translate(cob.x, cob.y + bob);
  ctx.rotate(0.5);
  ctx.fillStyle = '#f7c948';
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d99a1f';
  ctx.lineWidth = 1.4;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(-6, i * 5);
    ctx.lineTo(6, i * 5);
    ctx.stroke();
  }
  ctx.fillStyle = '#4e9a3d';
  ctx.beginPath();
  ctx.moveTo(-6, 8);
  ctx.quadraticCurveTo(-13, 18, -4, 20);
  ctx.quadraticCurveTo(-2, 12, 0, 10);
  ctx.quadraticCurveTo(2, 12, 4, 20);
  ctx.quadraticCurveTo(13, 18, 6, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// A hay bale: the turkey's hiding place, drawn golden with straw strokes.
export function drawHay(ctx, bale) {
  ctx.save();
  ctx.fillStyle = '#e3b94e';
  panel(ctx, bale.x, bale.y, bale.w, bale.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#b98f2e';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(150,110,30,0.7)';
  for (let i = 0; i < 7; i++) {
    const y = bale.y + 8 + i * ((bale.h - 16) / 6);
    ctx.beginPath();
    ctx.moveTo(bale.x + 6, y);
    ctx.lineTo(bale.x + bale.w - 6, y + (i % 2 ? 3 : -3));
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(120,85,15,0.85)';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIDE', bale.x + bale.w / 2, bale.y + bale.h / 2 + 4);
  ctx.restore();
}

// The oven: a dark range with a glowing door and a ring of dangerous heat around it.
export function drawOven(ctx, oven, time) {
  ctx.save();
  const shimmer = 0.16 + Math.sin(time * 6) * 0.05;
  ctx.fillStyle = `rgba(255,90,30,${shimmer})`;
  ctx.fillRect(oven.x - OVEN_HEAT, oven.y - OVEN_HEAT, oven.w + OVEN_HEAT * 2, oven.h + OVEN_HEAT * 2);
  ctx.fillStyle = '#3a3f46';
  panel(ctx, oven.x, oven.y, oven.w, oven.h, 8);
  ctx.fill();
  ctx.strokeStyle = '#14171b';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ff7a26';
  panel(ctx, oven.x + 14, oven.y + 22, oven.w - 28, oven.h - 36, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,220,120,0.85)';
  panel(ctx, oven.x + 20, oven.y + 28, oven.w - 40, 10, 4);
  ctx.fill();
  ctx.fillStyle = '#cfd6de';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(oven.x + 18 + i * ((oven.w - 36) / 3), oven.y + 11, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffb37a';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OVEN 450°', oven.x + oven.w / 2, oven.y + oven.h - 6);
  ctx.restore();
}

// A carving knife mid-spin: silver blade, wooden handle, motion arc.
export function drawKnife(ctx, knife) {
  ctx.save();
  ctx.translate(knife.x, knife.y);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 20, knife.angle, knife.angle + 1.6);
  ctx.stroke();
  ctx.rotate(knife.angle);
  ctx.fillStyle = '#dfe6ec';
  ctx.beginPath();
  ctx.moveTo(-4, -3);
  ctx.lineTo(20, -1);
  ctx.quadraticCurveTo(26, 0, 20, 3);
  ctx.lineTo(-4, 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8b98a5';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = '#7a4a21';
  panel(ctx, -18, -3.5, 14, 7, 3);
  ctx.fill();
  ctx.restore();
}

// The farmer's vision cone: pale yellow while patrolling, hot red while chasing.
export function drawVisionCone(ctx, farmer, stage) {
  ctx.save();
  const chasing = farmer.mode === 'chase';
  const searching = farmer.mode === 'search';
  ctx.fillStyle = chasing ? 'rgba(255,60,40,0.34)' : searching ? 'rgba(255,170,40,0.30)' : 'rgba(255,230,120,0.26)';
  ctx.beginPath();
  ctx.moveTo(farmer.x, farmer.y);
  ctx.arc(farmer.x, farmer.y, stage.visionRange, farmer.facing - stage.visionHalfAngle, farmer.facing + stage.visionHalfAngle);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Farmer Dale from above: straw hat, red shirt, blue overalls, boots mid-stride, net in hand.
export function drawFarmer(ctx, farmer, time) {
  ctx.save();
  ctx.translate(farmer.x, farmer.y);
  ctx.rotate(farmer.facing);
  const stride = Math.sin(farmer.stride) * 5;
  // boots
  ctx.fillStyle = '#4a2f16';
  ctx.fillRect(-14, -13 + stride * 0.4, 12, 7);
  ctx.fillRect(-14, 6 - stride * 0.4, 12, 7);
  // overalls body
  ctx.fillStyle = '#2f5aa8';
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  // red shirt shoulders
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.ellipse(6, -11, 8, 5, 0.4, 0, Math.PI * 2);
  ctx.ellipse(6, 11, 8, 5, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // head + straw hat
  ctx.fillStyle = '#f2c48d';
  ctx.beginPath();
  ctx.arc(9, 0, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.arc(9, 0, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a13f';
  ctx.beginPath();
  ctx.arc(9, 0, 7.5, 0, Math.PI * 2);
  ctx.fill();
  // butterfly net reaching forward
  ctx.strokeStyle = '#6e4520';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(12, 8);
  ctx.lineTo(34, 14);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(240,240,230,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(40, 16, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // The "!" when he spots the turkey, the "?" while he searches.
  if (farmer.alertFlash > 0 || farmer.mode === 'search') {
    ctx.save();
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = farmer.alertFlash > 0 ? '#ff3b30' : '#ffb340';
    ctx.strokeStyle = '#fff6e0';
    ctx.lineWidth = 4;
    const mark = farmer.alertFlash > 0 ? '!' : '?';
    const y = farmer.y - 30 + Math.sin(time * 8) * 2;
    ctx.strokeText(mark, farmer.x, y);
    ctx.fillText(mark, farmer.x, y);
    ctx.restore();
  }
}

// The turkey from above: tail fan, plump body, head with beak and wattle, flapping wings.
export function drawTurkey(ctx, turkey, time) {
  ctx.save();
  ctx.translate(turkey.x, turkey.y);
  const bob = Math.sin(turkey.waddle) * 1.6;
  ctx.translate(0, bob * 0.4);
  ctx.rotate(turkey.facing);
  if (turkey.safeTimer > 0 && Math.floor(time * 10) % 2 === 0) ctx.globalAlpha = 0.45;

  // Tail fan: five feathers in autumn colours behind the body.
  const featherColors = ['#b5522a', '#d97b2f', '#e0a83c', '#c24e2e', '#8a5a2b'];
  for (let i = 0; i < 5; i++) {
    const angle = Math.PI + (i - 2) * 0.42;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = featherColors[i];
    ctx.beginPath();
    ctx.ellipse(16, 0, 15, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Feet
  ctx.fillStyle = '#e08a2e';
  const step = Math.sin(turkey.waddle) * 4;
  ctx.fillRect(-6, -11 + step * 0.3, 9, 4);
  ctx.fillRect(-6, 7 - step * 0.3, 9, 4);
  // Body
  ctx.fillStyle = turkey.hurtFlash > 0 ? '#e05252' : '#7a4a21';
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,235,200,0.35)';
  ctx.beginPath();
  ctx.ellipse(3, -3, 9, 6, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Wings, flapping harder while dashing.
  const flap = Math.sin(turkey.waddle * (turkey.dashing ? 2 : 1)) * (turkey.dashing ? 7 : 3);
  ctx.fillStyle = '#5d3715';
  ctx.beginPath();
  ctx.ellipse(-2, -13 - flap * 0.4, 11, 5, -0.5, 0, Math.PI * 2);
  ctx.ellipse(-2, 13 + flap * 0.4, 11, 5, 0.5, 0, Math.PI * 2);
  ctx.fill();
  // Head, beak, wattle, eye.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.arc(15, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7c948';
  ctx.beginPath();
  ctx.moveTo(21, -3);
  ctx.lineTo(29, 0);
  ctx.lineTo(21, 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d63c2e';
  ctx.beginPath();
  ctx.ellipse(19, 5, 3, 5, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1206';
  ctx.beginPath();
  ctx.arc(16, -3, 1.9, 0, Math.PI * 2);
  ctx.arc(16, 3, 1.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (turkey.hidden) {
    ctx.save();
    ctx.fillStyle = 'rgba(255,246,224,0.9)';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('hidden…', turkey.x, turkey.y - 26);
    ctx.restore();
  }
}

// The whole play scene for one frame: floor, gate, hazards, cone, actors, in paint order.
export function drawWorld(ctx, game, time) {
  const stage = game.stage;
  drawFloor(ctx, stage, game.stageIndex);
  drawGate(ctx, stage.gate, time);
  for (const bale of stage.hay) drawHay(ctx, bale);
  drawWalls(ctx, stage, game.stageIndex);
  for (const oven of stage.ovens) drawOven(ctx, oven, time);
  for (const cob of game.state.corn) if (!cob.eaten) drawCorn(ctx, cob, time);
  for (const knife of game.state.knives) drawKnife(ctx, knife);
  drawVisionCone(ctx, game.farmer, stage);
  drawFarmer(ctx, game.farmer, time);
  drawTurkey(ctx, game.turkey, time);
}

// The title screen: big name, the turkey hero, Farmer Dale looming, how to play, START button.
export function drawTitle(ctx, game, time) {
  ctx.fillStyle = '#f2a541';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#e07b39';
  ctx.fillRect(0, VIEW.height - 150, VIEW.width, 150);
  // Sun and falling leaves.
  ctx.fillStyle = '#ffd873';
  ctx.beginPath();
  ctx.arc(830, 90, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c24e2e';
  for (let i = 0; i < 14; i++) {
    const x = (i * 173 + Math.sin(time + i) * 24 + VIEW.width) % VIEW.width;
    const y = ((time * 26 + i * 61) % (VIEW.height + 30)) - 15;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time + i);
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Farm silhouette: barn and fence along the horizon.
  ctx.fillStyle = '#8a4b26';
  ctx.fillRect(60, 300, 190, 110);
  ctx.beginPath();
  ctx.moveTo(45, 300);
  ctx.lineTo(155, 235);
  ctx.lineTo(265, 300);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6e3a1c';
  ctx.fillRect(125, 345, 60, 65);
  ctx.fillStyle = '#7a4a21';
  for (let x = 300; x < VIEW.width; x += 46) ctx.fillRect(x, 368, 8, 42);
  ctx.fillRect(300, 380, VIEW.width - 300, 7);
  ctx.fillRect(300, 396, VIEW.width - 300, 7);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#5d2d0c';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillText('GOBBLE DASH', VIEW.width / 2 + 4, 124);
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('GOBBLE DASH', VIEW.width / 2, 120);
  ctx.font = 'italic bold 30px Georgia, serif';
  ctx.fillStyle = '#7a2d12';
  ctx.fillText('The Great Thanksgiving Escape', VIEW.width / 2, 168);

  // Hero turkey sprinting right, Farmer Dale in pursuit.
  drawTurkey(ctx, { x: 380, y: 300, facing: 0, waddle: time * 12, dashing: true, hidden: false, hurtFlash: 0, safeTimer: 0 }, time);
  drawFarmer(ctx, { x: 230, y: 292, facing: 0, stride: time * 9, mode: 'chase', alertFlash: 0.5 }, time);
  ctx.fillStyle = '#5d2d0c';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('You are the turkey. Dinner is at six. You have other plans.', VIEW.width / 2, 352);

  drawButton(ctx, game.buttons.start, 'START THE ESCAPE', false);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#6e3a1c';
  ctx.fillText('Arrows / WASD to waddle · hold SPACE to dash · click to move · hide in hay · grab corn · reach ESCAPE', VIEW.width / 2, 506);
  ctx.fillText('3 stages: farmyard → barn → kitchen. Dodge Farmer Dale, the carving knives and the oven!', VIEW.width / 2, 528);
}

// The escaped ending: sunrise over the hills, a free turkey, final score, PLAY AGAIN button.
export function drawEscaped(ctx, game, time) {
  ctx.fillStyle = '#ffd873';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#ff9e57';
  ctx.beginPath();
  ctx.arc(VIEW.width / 2, 330, 120, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#7ec850';
  ctx.beginPath();
  ctx.moveTo(0, 400);
  ctx.quadraticCurveTo(240, 330, 480, 400);
  ctx.quadraticCurveTo(720, 460, VIEW.width, 400);
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.lineTo(0, VIEW.height);
  ctx.closePath();
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5d2d0c';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('YOU ESCAPED!', VIEW.width / 2, 110);
  ctx.font = 'italic bold 24px Georgia, serif';
  ctx.fillStyle = '#7a2d12';
  ctx.fillText('Thanksgiving dinner is cancelled. The turkey lives to gobble another day.', VIEW.width / 2, 152);
  drawTurkey(ctx, { x: VIEW.width / 2, y: 300, facing: -0.4, waddle: time * 6, dashing: false, hidden: false, hurtFlash: 0, safeTimer: 0 }, time);
  ctx.fillStyle = '#5d2d0c';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(`Final score ${game.score} · Corn ${game.cornEaten} · Distance ${Math.round(game.turkey.distance / 10)} m`, VIEW.width / 2, 400);
  drawButton(ctx, game.buttons.again, 'PLAY AGAIN', false);
}

// The caught ending: the dinner table gag, final score, TRY AGAIN button.
export function drawCaught(ctx, game, time) {
  ctx.fillStyle = '#5d2d0c';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#f7e3ba';
  ctx.beginPath();
  ctx.ellipse(VIEW.width / 2, 320, 210, 90, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8d5ae';
  ctx.beginPath();
  ctx.ellipse(VIEW.width / 2, 320, 165, 66, 0, 0, Math.PI * 2);
  ctx.fill();
  // The turkey, plated, with a sprig of parsley. A moment of silence.
  drawTurkey(ctx, { x: VIEW.width / 2, y: 312, facing: 0.3, waddle: 0, dashing: false, hidden: false, hurtFlash: 0, safeTimer: 0 }, time);
  ctx.fillStyle = '#4e9a3d';
  ctx.beginPath();
  ctx.ellipse(VIEW.width / 2 + 40, 290, 12, 5, 0.6, 0, Math.PI * 2);
  ctx.ellipse(VIEW.width / 2 + 52, 296, 10, 4, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9bd';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('CAUGHT!', VIEW.width / 2, 110);
  ctx.font = 'italic bold 24px Georgia, serif';
  ctx.fillStyle = '#f7c948';
  ctx.fillText('Farmer Dale wins this round. The gravy boat is already out…', VIEW.width / 2, 152);
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillStyle = '#ffe9bd';
  ctx.fillText(`Score ${game.score} · Corn ${game.cornEaten} · Distance ${Math.round(game.turkey.distance / 10)} m`, VIEW.width / 2, 440);
  drawButton(ctx, game.buttons.again, 'TRY AGAIN', false);
}
