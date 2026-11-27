// Drawing only: the world's state and the current screen in, pixels out.
// The 1280x720 playfield is scaled to fit the window and centred. All art
// is drawn in Canvas — an original turkey, farmer, barn and kitchen, in one
// autumn palette — so the screenshots read at a glance when shrunk.
import { FIELD, FONT, LIVES, PALETTE } from './config.js';
import { KIND_CORN, KIND_FENCE, KIND_GOLDEN, KIND_HAY, KIND_KNIFE, KIND_OVEN } from './world.js';
import { FARMER_CAUGHT, FARMER_SEARCH } from './farmer.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_ESCAPED = 'escaped';

const PANEL = { width: 640, top: 150, line: 34, bottom: 76 };

function cachedLabel(prefix) {
  let value = -1;
  let text = '';
  return function label(next) {
    if (next !== value) { value = next; text = prefix + next; }
    return text;
  };
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const scoreLabel = cachedLabel('Score ');
  const distLabel = cachedLabel('');
  const stageLabel = cachedLabel('');
  const finalLabel = cachedLabel('Score ');
  const bestLabel = cachedLabel('Best ');
  const fonts = new Map();

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align, bold) {
    if (!fonts.has(size + (bold ? 'b' : ''))) fonts.set(size + (bold ? 'b' : ''), `${bold ? 'bold ' : ''}${size}px ${FONT}`);
    context.font = fonts.get(size + (bold ? 'b' : ''));
    context.fillStyle = color;
    context.textAlign = align || 'left';
    context.fillText(value, x, y);
  }

  function circle(x, y, r, color) {
    context.fillStyle = color;
    context.beginPath(); context.arc(x, y, r, 0, Math.PI * 2); context.fill();
  }

  /** The turkey: fanned tail, brown body, pale head, red wattle, orange beak. */
  function drawTurkey(player, hidden) {
    const cx = player.x + player.width / 2;
    const base = player.y + player.height;
    if (hidden) {
      // Tucked behind hay: only the tail fan and an eye peek out.
      for (let i = 0; i < 3; i += 1) {
        context.fillStyle = PALETTE.turkeyTail[i];
        context.beginPath(); context.arc(cx, base - 6, 26 - i * 5, Math.PI, 0); context.fill();
      }
      circle(cx + 10, base - 34, 4, '#1a1a1a');
      return;
    }
    for (let i = 0; i < 3; i += 1) {
      context.fillStyle = PALETTE.turkeyTail[i];
      context.beginPath(); context.arc(cx, base - 8, 34 - i * 7, Math.PI * 1.05, -0.05 * Math.PI); context.fill();
    }
    context.fillStyle = PALETTE.turkeyBody;
    context.beginPath(); context.ellipse(cx, base - 14, 24, 22, 0, 0, Math.PI * 2); context.fill();
    // wing
    context.fillStyle = '#6e3d20';
    context.beginPath(); context.ellipse(cx - 4, base - 14, 13, 9, -0.4, 0, Math.PI * 2); context.fill();
    // head + beak + wattle
    circle(cx + 14, base - 44, 11, PALETTE.turkeyHead);
    context.fillStyle = '#e8912d';
    context.beginPath(); context.moveTo(cx + 24, base - 46); context.lineTo(cx + 36, base - 42); context.lineTo(cx + 24, base - 38); context.closePath(); context.fill();
    context.fillStyle = PALETTE.wattle;
    context.fillRect(cx + 20, base - 36, 6, 12);
    circle(cx + 17, base - 47, 2.5, '#1a1a1a');
    // running legs
    context.strokeStyle = '#e8912d'; context.lineWidth = 4;
    context.beginPath(); context.moveTo(cx - 6, base - 2); context.lineTo(cx - 10, base + 8); context.moveTo(cx + 6, base - 2); context.lineTo(cx + 12, base + 8); context.stroke();
  }

  /** Farmer Bram: straw hat, blue shirt, apron, angry moustache, grabbing hands. */
  function drawFarmer(farmer, player) {
    const fx = player.x - farmer.gap - 70;
    const base = FIELD.groundY;
    const bob = Math.sin(farmer.bob) * 4;
    if (fx < -90) return;
    context.fillStyle = PALETTE.farmerShirt;
    context.fillRect(fx + 18, base - 92 + bob, 44, 62);
    context.fillStyle = '#e8dcc0'; // apron
    context.fillRect(fx + 26, base - 88 + bob, 28, 58);
    circle(fx + 40, base - 108 + bob, 17, PALETTE.farmerSkin);
    // moustache + eyes
    context.fillStyle = '#5a3a22';
    context.fillRect(fx + 30, base - 104 + bob, 20, 5);
    circle(fx + 34, base - 114 + bob, 2, '#1a1a1a');
    circle(fx + 46, base - 114 + bob, 2, '#1a1a1a');
    // straw hat
    context.fillStyle = PALETTE.farmerHat;
    context.beginPath(); context.ellipse(fx + 40, base - 122 + bob, 30, 8, 0, 0, Math.PI * 2); context.fill();
    context.fillRect(fx + 26, base - 140 + bob, 28, 20);
    // reaching arm
    context.strokeStyle = PALETTE.farmerSkin; context.lineWidth = 9;
    context.beginPath(); context.moveTo(fx + 56, base - 78 + bob); context.lineTo(fx + 78, base - 66 + bob); context.stroke();
    // legs
    context.strokeStyle = '#3a2a1a'; context.lineWidth = 8;
    context.beginPath(); context.moveTo(fx + 28, base - 30); context.lineTo(fx + 22, base); context.moveTo(fx + 52, base - 30); context.lineTo(fx + 58, base); context.stroke();
    if (farmer.state === FARMER_SEARCH) {
      text('?', fx + 40, base - 158 + bob, 34, PALETTE.text, 'center', true);
    }
  }

  function drawKnife(item) {
    const handle = item.height * 0.32;
    context.fillStyle = PALETTE.knifeHandle;
    context.fillRect(item.x + item.width * 0.4, item.y, item.width * 0.2, handle);
    context.fillStyle = PALETTE.knife;
    context.beginPath();
    context.moveTo(item.x, item.y + handle);
    context.lineTo(item.x + item.width, item.y + handle);
    context.lineTo(item.x + item.width / 2, item.y + item.height);
    context.closePath(); context.fill();
  }

  function drawOven(item) {
    context.fillStyle = PALETTE.oven;
    context.fillRect(item.x, item.y, item.width, item.height);
    context.fillStyle = '#22242c';
    context.fillRect(item.x + 14, item.y + 16, item.width - 28, 54);
    // glowing oven mouth + a turkey-shaped roast silhouette inside
    context.fillStyle = PALETTE.ovenGlow;
    context.fillRect(item.x + 22, item.y + 24, item.width - 44, 38);
    context.fillStyle = '#7a2d12';
    context.beginPath(); context.ellipse(item.x + item.width / 2, item.y + 44, 26, 12, 0, 0, Math.PI * 2); context.fill();
    context.fillStyle = PALETTE.text;
    text('OVEN', item.x + item.width / 2, item.y + item.height - 16, 20, PALETTE.text, 'center', true);
    // heat shimmer: three wavy lines above
    context.strokeStyle = 'rgba(255,122,42,0.7)'; context.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      context.beginPath();
      context.moveTo(item.x + 30 + i * 45, item.y - 6);
      context.quadraticCurveTo(item.x + 36 + i * 45, item.y - 18, item.x + 30 + i * 45, item.y - 30);
      context.stroke();
    }
  }

  function drawField(state) {
    const stage = state.stage;
    const sky = stage === 0 ? PALETTE.skyFarm : stage === 1 ? PALETTE.skyBarn : PALETTE.skyKitchen;
    const ground = stage === 0 ? PALETTE.groundFarm : stage === 1 ? PALETTE.groundBarn : PALETTE.groundKitchen;
    context.fillStyle = sky;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    circle(1080, 110, 52, PALETTE.sun);
    // drifting clouds, parallaxed by distance so the run feels like motion
    context.fillStyle = 'rgba(255,243,221,0.85)';
    for (let i = 0; i < 3; i += 1) {
      const cx = ((i * 520 - state.distance * 6) % 1400 + 1400) % 1400 - 60;
      const cy = 70 + i * 55;
      context.beginPath();
      context.ellipse(cx, cy, 70, 22, 0, 0, Math.PI * 2);
      context.ellipse(cx + 45, cy + 8, 48, 16, 0, 0, Math.PI * 2);
      context.fill();
    }
    // distant barn silhouette (farmyard + barn stages)
    if (stage < 2) {
      context.fillStyle = PALETTE.barnRed;
      context.fillRect(880, 380, 260, 220);
      context.beginPath(); context.moveTo(860, 382); context.lineTo(1010, 300); context.lineTo(1160, 382); context.closePath(); context.fill();
      context.fillStyle = PALETTE.barnTrim;
      context.fillRect(990, 470, 40, 130);
      context.fillRect(920, 420, 60, 60);
      context.fillRect(1060, 420, 60, 60);
    } else {
      // kitchen: tiled wall, hanging knives, big window with dusk outside
      context.fillStyle = '#8e6a4a';
      context.fillRect(0, 0, FIELD.width, 330);
      context.strokeStyle = 'rgba(0,0,0,0.15)'; context.lineWidth = 2;
      for (let x = 0; x < FIELD.width; x += 64) { context.beginPath(); context.moveTo(x, 0); context.lineTo(x, 330); context.stroke(); }
      for (let y = 0; y < 330; y += 64) { context.beginPath(); context.moveTo(0, y); context.lineTo(FIELD.width, y); context.stroke(); }
      for (let i = 0; i < 4; i += 1) drawKnife({ x: 180 + i * 260, y: 60, width: 22, height: 58 });
      text('THANKSGIVING KITCHEN', FIELD.width / 2, 300, 26, '#f5e6c8', 'center', true);
    }
    // ground + grass tufts / floorboards
    context.fillStyle = ground;
    context.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    if (stage < 2) {
      context.fillStyle = PALETTE.grass;
      for (let x = 20; x < FIELD.width; x += 90) {
        context.beginPath(); context.moveTo(x, FIELD.groundY); context.lineTo(x + 8, FIELD.groundY - 14); context.lineTo(x + 16, FIELD.groundY); context.closePath(); context.fill();
      }
      // pumpkin patch: a few orange pumpkins sitting on the ground
      for (let i = 0; i < 4; i += 1) {
        const px = ((i * 340 + 120 - state.distance * 12) % 1400 + 1400) % 1400 - 40;
        context.fillStyle = '#d96a1e';
        context.beginPath(); context.ellipse(px, FIELD.groundY + 26, 26, 18, 0, 0, Math.PI * 2); context.fill();
        context.fillStyle = '#7da05c';
        context.fillRect(px - 2, FIELD.groundY + 2, 5, 8);
      }
    }
    // items
    for (const item of state.items) {
      if (!item.active) continue;
      if (item.kind === KIND_KNIFE) drawKnife(item);
      else if (item.kind === KIND_OVEN) drawOven(item);
      else if (item.kind === KIND_FENCE) {
        context.fillStyle = '#7a4a26';
        context.fillRect(item.x, item.y, item.width, 10);
        context.fillRect(item.x, item.y + 26, item.width, 10);
        context.fillRect(item.x + 6, item.y, 8, item.height);
        context.fillRect(item.x + item.width - 14, item.y, 8, item.height);
      } else if (item.kind === KIND_HAY) {
        context.fillStyle = PALETTE.hay;
        context.beginPath(); context.ellipse(item.x + item.width / 2, item.y + item.height / 2, item.width / 2, item.height / 2, 0, 0, Math.PI * 2); context.fill();
        context.strokeStyle = '#a67c1e'; context.lineWidth = 3;
        context.beginPath(); context.ellipse(item.x + item.width / 2, item.y + item.height / 2, item.width / 2 - 10, item.height / 2 - 10, 0, 0, Math.PI * 2); context.stroke();
        // straw lines so the bale reads as hay, not a coin
        context.strokeStyle = '#b98a24'; context.lineWidth = 2;
        for (let s = -1; s <= 1; s += 1) {
          context.beginPath();
          context.moveTo(item.x + 14, item.y + item.height / 2 + s * 16);
          context.lineTo(item.x + item.width - 14, item.y + item.height / 2 + s * 16);
          context.stroke();
        }
        text('HIDE', item.x + item.width / 2, item.y - 8, 16, PALETTE.text, 'center', true);
      } else if (item.kind === KIND_CORN || item.kind === KIND_GOLDEN) {
        context.fillStyle = item.kind === KIND_GOLDEN ? PALETTE.cornGolden : PALETTE.corn;
        context.beginPath(); context.ellipse(item.x + item.width / 2, item.y + item.height / 2, 11, 15, 0, 0, Math.PI * 2); context.fill();
        context.fillStyle = '#7da05c';
        context.fillRect(item.x + item.width / 2 - 2, item.y - 8, 4, 10);
      }
    }
    const player = state.player;
    if (player.invulnerable === 0 || Math.floor(player.invulnerable * 10) % 2 === 1) drawTurkey(player, player.hidden);
    drawFarmer(state.farmer, player);
  }

  function drawHud(state) {
    context.textBaseline = 'top';
    // Dark panel behind the top-left HUD block: the FARMER label used to
    // sit on a drifting cloud (cover shot) and the "RIGHT BEHIND YOU!"
    // warning ran along the meter bar. The panel keeps every HUD line
    // readable whatever the backdrop is doing behind it.
    context.fillStyle = 'rgba(0,0,0,0.38)';
    context.fillRect(12, 8, 256, 112);
    text(scoreLabel(Math.floor(state.score)), 24, 18, 28, PALETTE.text, 'left', true);
    text(`Stage ${state.stage + 1} — ${['Farmyard', 'Barn', 'Kitchen'][state.stage]}`, FIELD.width / 2, 18, 24, PALETTE.text, 'center', true);
    text(distLabel(Math.floor(state.distance)) + 'm', FIELD.width / 2, 48, 22, PALETTE.muted, 'center');
    // lives as hearts
    for (let life = 0; life < LIVES; life += 1) {
      const x = FIELD.width - 24 - (LIVES - life) * 34;
      context.fillStyle = life < state.lives ? '#ff5340' : 'rgba(255,255,255,0.2)';
      context.beginPath();
      context.moveTo(x + 10, 44); context.arc(x + 4, 36, 7, Math.PI, 0); context.arc(x + 16, 36, 7, Math.PI, 0);
      context.lineTo(x + 10, 44); context.closePath(); context.fill();
    }
    // farmer gap meter
    const gap = state.farmer.gap;
    const meterW = 220;
    const mx = 24, my = 56;
    context.fillStyle = 'rgba(0,0,0,0.45)';
    context.fillRect(mx, my, meterW, 16);
    context.fillStyle = gap < 90 ? PALETTE.alarm : gap < 180 ? '#ff9a2a' : PALETTE.good;
    context.fillRect(mx, my, meterW * (gap / 420), 16);
    text('FARMER', mx, my + 20, 15, PALETTE.text, 'left', true);
    // Warning on its own line under the label, inside the HUD panel —
    // never alongside (or over) the meter bar.
    if (gap < 90) text('HE IS RIGHT BEHIND YOU!', mx, my + 38, 18, PALETTE.alarm, 'left', true);
    // banner
    if (state.bannerTimer > 0 && state.banner) {
      text(state.banner, FIELD.width / 2, 110, 30, state.banner.includes('SPOTTED') ? PALETTE.alarm : PALETTE.cornGolden, 'center', true);
    }
    // controls hint
    text('← → move · Space jump ×2 · ↓ hide in hay · Shift dash · P pause · M mute', FIELD.width / 2, FIELD.height - 26, 16, 'rgba(255,243,221,0.75)', 'center');
  }

  function drawPanel(title, lines, prompt, accent) {
    const height = PANEL.top + lines.length * PANEL.line + PANEL.bottom;
    const x = (FIELD.width - PANEL.width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = 'rgba(0,0,0,0.45)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.panel;
    context.fillRect(x, y, PANEL.width, height);
    context.strokeStyle = accent || PALETTE.panelEdge; context.lineWidth = 4;
    context.strokeRect(x, y, PANEL.width, height);
    context.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 78, 46, PALETTE.text, 'center', true);
    for (let index = 0; index < lines.length; index += 1) {
      text(lines[index], FIELD.width / 2, y + PANEL.top + index * PANEL.line, 21, PALETTE.muted, 'center');
    }
    text(prompt, FIELD.width / 2, y + height - 38, 23, PALETTE.corn, 'center', true);
  }

  function draw(state, screen, best) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    const shakeX = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 24 : 0;
    const shakeY = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 24 : 0;
    context.setTransform(view.scale, 0, 0, view.scale, view.x + shakeX * view.scale, view.y + shakeY * view.scale);
    drawField(state);
    if (screen === SCREEN_TITLE) {
      drawPanel('GOBBLE DASH', [
        "Tom the turkey is on the Thanksgiving menu —",
        'outrun Farmer Bram through the farmyard,',
        'hide in the hay, dodge the carving knives,',
        'and jump the oven before dinner is served.',
        '',
        'Best ' + best,
      ], 'Press Space or click to start', PALETTE.panelEdge);
      return;
    }
    drawHud(state);
    if (screen === SCREEN_PAUSED) {
      drawPanel('Paused', ['The knives will wait for you.', 'The farmer will not wait long.'], 'Press P to resume');
    } else if (screen === SCREEN_OVER) {
      drawPanel('CAUGHT FOR DINNER', [
        'Farmer Bram got his turkey after all.',
        finalLabel(Math.floor(state.score)) + '  ·  ' + Math.floor(state.distance) + 'm run  ·  Best ' + best,
        '',
        'Tip: hide in the hay when he gets close,',
        'and jump the oven — never run through it.',
      ], 'Press Space or click to run again', PALETTE.alarm);
    } else if (screen === SCREEN_ESCAPED) {
      drawPanel('ESCAPED!', [
        'Tom made it past the kitchen door —',
        'Thanksgiving is saved, and so is dinner.',
        finalLabel(Math.floor(state.score)) + '  ·  900m run  ·  Best ' + best,
        '',
        'The farmer is still looking in the barn.',
      ], 'Press Space or click to run again', PALETTE.good);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
