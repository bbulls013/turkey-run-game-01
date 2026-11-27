// hud.js — the heads-up display: score, distance waddled, lives as little drumsticks, the
// stamina bar, the stage name, and the banners that announce a stage, a catch, or an escape.
// Drawn last, over the world, in big readable type so it survives being shrunk.

import { VIEW } from './world.js';

// A rounded rectangle path, the panel shape every HUD element shares.
export function panel(ctx, x, y, w, h, r = 10) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

// One drumstick life icon: a brown meat blob on a white bone.
function drumstick(ctx, x, y, alive) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.6);
  ctx.fillStyle = alive ? '#a55a28' : 'rgba(120,100,80,0.45)';
  ctx.beginPath();
  ctx.ellipse(0, -4, 8, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = alive ? '#f3e5cf' : 'rgba(200,180,150,0.5)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.lineTo(0, 13);
  ctx.stroke();
  ctx.fillStyle = alive ? '#f3e5cf' : 'rgba(200,180,150,0.5)';
  ctx.beginPath();
  ctx.arc(-3, 14, 3.4, 0, Math.PI * 2);
  ctx.arc(3, 14, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The top bar: stage name left, score and distance centre, lives and stamina right.
export function drawHud(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(43,24,8,0.82)';
  panel(ctx, 10, 8, VIEW.width - 20, 52, 12);
  ctx.fill();
  ctx.strokeStyle = '#e8b25c';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#ffe9bd';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(game.stage.name, 24, 35);

  ctx.textAlign = 'center';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(`Score ${game.score}`, VIEW.width / 2 - 90, 35);
  ctx.fillText(`Distance ${Math.round(game.turkey.distance / 10)} m`, VIEW.width / 2 + 110, 35);

  for (let i = 0; i < 3; i++) drumstick(ctx, VIEW.width - 200 + i * 32, 34, i < game.lives);

  // Stamina bar under the lives: green while dashing is affordable, red when spent.
  const stamina = game.turkey.stamina / 100;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  panel(ctx, VIEW.width - 108, 24, 84, 20, 6);
  ctx.fill();
  ctx.fillStyle = stamina > 0.25 ? '#7ec850' : '#e05252';
  if (stamina > 0.02) {
    panel(ctx, VIEW.width - 105, 27, 78 * stamina, 14, 4);
    ctx.fill();
  }
  ctx.fillStyle = '#ffe9bd';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.fillText('DASH', VIEW.width - 66, 34);
  ctx.restore();
}

// A centred banner with a title and a subtitle, used for stage intros and mid-run warnings.
export function drawBanner(ctx, title, subtitle, color = '#ffe9bd') {
  ctx.save();
  ctx.fillStyle = 'rgba(43,24,8,0.78)';
  panel(ctx, VIEW.width / 2 - 320, 84, 640, 92, 14);
  ctx.fill();
  ctx.strokeStyle = '#e8b25c';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(title, VIEW.width / 2, 120);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#f7e3ba';
  ctx.fillText(subtitle, VIEW.width / 2, 152);
  ctx.restore();
}

// A menu button with a label; returns nothing — input.js tests clicks against the same rect.
export function drawButton(ctx, button, label, hot) {
  ctx.save();
  ctx.fillStyle = hot ? '#c0392b' : '#a93226';
  panel(ctx, button.x, button.y, button.w, button.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffe9bd';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, button.x + button.w / 2, button.y + button.h / 2 + 1);
  ctx.restore();
}
