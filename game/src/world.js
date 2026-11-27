// The game's rules and state, with no drawing and no browser in it: the
// turkey, the farmer, falling knives, the oven, fences, hay bales to hide
// behind, corn, the three stages, collisions, score, lives and distance.
// step() advances one fixed step and returns what happened as bit flags, so
// the caller can react (sounds, banners) without the world knowing about
// screens or sound. Nothing here allocates after createWorld returns.
import { CORN, ESCAPE_DISTANCE, FIELD, KNIFE, LIVES, OVEN, PLAYER, STAGES, STEP } from './config.js';
import { FARMER_CAUGHT, createFarmer } from './farmer.js';

export const KIND_KNIFE = 0;
export const KIND_CORN = 1;
export const KIND_GOLDEN = 2;
export const KIND_FENCE = 3;
export const KIND_HAY = 4;
export const KIND_OVEN = 5;

export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_OVER = 4;
export const EVENT_ESCAPED = 8;
export const EVENT_SPOTTED = 16;
export const EVENT_HIDDEN = 32;
export const EVENT_STAGE = 64;
export const EVENT_NEAR_MISS = 128;

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random) {
  const farmerApi = createFarmer();
  const player = {
    x: 300, y: FIELD.groundY - PLAYER.height, width: PLAYER.width, height: PLAYER.height,
    vy: 0, onGround: true, jumps: 0, invulnerable: 0, dashTime: 0, dashCooldown: 0, hidden: false,
  };
  const pool = [];
  for (let index = 0; index < 96; index += 1) {
    pool.push({ active: false, kind: KIND_KNIFE, x: 0, y: 0, width: 0, height: 0, speed: 0, scored: false });
  }
  const state = {
    player, farmer: farmerApi.farmer, items: pool, score: 0, lives: LIVES,
    distance: 0, stage: 0, elapsed: 0, speed: PLAYER.runSpeed,
    banner: '', bannerTimer: 0, shake: 0, nearMiss: 0,
    knifeTimer: 0, fenceTimer: 0, cornTimer: 0, hayTimer: 0,
  };

  function stageConfig() { return STAGES[Math.min(state.stage, STAGES.length - 1)]; }

  function reset() {
    player.x = 300;
    player.y = FIELD.groundY - player.height;
    player.vy = 0; player.onGround = true; player.jumps = 0; player.invulnerable = 0;
    player.dashTime = 0; player.dashCooldown = 0; player.hidden = false;
    for (const item of pool) { item.active = false; item.scored = false; }
    farmerApi.reset();
    state.score = 0; state.lives = LIVES; state.distance = 0; state.stage = 0;
    state.elapsed = 0; state.banner = ''; state.bannerTimer = 0; state.shake = 0;
    state.knifeTimer = 1.0; state.fenceTimer = 1.6; state.cornTimer = 0.9; state.hayTimer = 3.0;
  }

  function freeItem() {
    for (let index = 0; index < pool.length; index += 1) if (!pool[index].active) return pool[index];
    return null;
  }

  function spawn(kind, x, y, width, height, speed) {
    const item = freeItem();
    if (item === null) return;
    item.active = true; item.kind = kind; item.x = x; item.y = y;
    item.width = width; item.height = height; item.speed = speed; item.scored = false;
  }

  function spawnKnife() {
    spawn(KIND_KNIFE, FIELD.width + 40, -KNIFE.height, KNIFE.width, KNIFE.height,
      KNIFE.fallSpeed + KNIFE.fallPerStage * state.stage + random() * 90);
    // Knives fall straight down from a random x once they are on screen.
    const item = pool.find((i) => i.active && i.kind === KIND_KNIFE && i.y < 0);
    if (item) item.x = 80 + random() * (FIELD.width - 160);
  }

  function spawnFence() { spawn(KIND_FENCE, FIELD.width + 40, FIELD.groundY - 64, 70, 64, state.speed); }
  function spawnHay() { spawn(KIND_HAY, FIELD.width + 40, FIELD.groundY - 78, 96, 78, state.speed); }
  function spawnOven() { spawn(KIND_OVEN, FIELD.width + 40, FIELD.groundY - OVEN.height, OVEN.width, OVEN.height, state.speed); }
  function spawnCorn(golden) {
    spawn(golden ? KIND_GOLDEN : KIND_CORN, FIELD.width + 40,
      FIELD.groundY - 90 - random() * 180, CORN.size, CORN.size, state.speed);
  }

  function hurt() {
    if (player.invulnerable > 0) return 0;
    state.lives -= 1;
    player.invulnerable = PLAYER.invulnerable;
    state.shake = 0.35;
    return state.lives <= 0 ? EVENT_OVER : EVENT_HIT;
  }

  /**
   * One fixed step. `direction` -1/0/1, `jump`/`dash` one-shot, `hideHeld`
   * while Down is held. With `harmless` (title backdrop) things scroll but
   * nothing touches the player and nothing scores.
   */
  function step(dt, direction, jump, dash, hideHeld, harmless) {
    let events = 0;
    state.elapsed += dt;
    if (state.bannerTimer > 0) state.bannerTimer -= dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);

    // --- player vertical motion: a double jump (Space twice). One jump
    // alone cannot stay above a fence for the whole time it passes under
    // the turkey, so the second jump is the escape's timing tool.
    if (jump && player.jumps < 2 && !player.hidden) {
      player.vy = -PLAYER.jumpSpeed;
      player.onGround = false;
      player.jumps += 1;
    }
    player.vy += 1900 * dt;
    player.y += player.vy * dt;
    if (player.y >= FIELD.groundY - player.height) {
      player.y = FIELD.groundY - player.height;
      player.vy = 0; player.onGround = true; player.jumps = 0;
    }
    // --- player horizontal nudge + dash ---
    if (player.dashCooldown > 0) player.dashCooldown -= dt;
    if (dash && player.dashCooldown <= 0 && !player.hidden) {
      player.dashTime = PLAYER.dashTime;
      player.dashCooldown = PLAYER.dashCooldown;
      farmerApi.breathe(40); // a dash bursts away from the farmer
    }
    const dashing = player.dashTime > 0;
    if (dashing) player.dashTime -= dt;
    const speed = dashing ? PLAYER.dashSpeed : PLAYER.moveSpeed;
    player.x = Math.min(FIELD.width - 320, Math.max(60, player.x + direction * speed * dt));
    if (player.invulnerable > 0) player.invulnerable = Math.max(0, player.invulnerable - dt);

    // --- hiding: only behind a hay bale, only on the ground ---
    const nearHay = pool.some((i) => i.active && i.kind === KIND_HAY &&
      Math.abs((i.x + i.width / 2) - (player.x + player.width / 2)) < 70);
    const wasHidden = player.hidden;
    player.hidden = hideHeld && player.onGround && nearHay && !harmless;
    if (player.hidden && !wasHidden) {
      state.banner = 'HIDDEN! The farmer lost you...';
      state.bannerTimer = 1.4;
      events |= EVENT_HIDDEN;
    }

    // --- distance, speed and stage ---
    const scroll = state.speed * dt * (dashing ? 1.6 : 1);
    state.distance += scroll / 12;
    const stage = state.distance < 300 ? 0 : state.distance < 600 ? 1 : 2;
    if (stage !== state.stage) {
      state.stage = stage;
      state.banner = stage === 1 ? 'STAGE 2 — THE BARN' : 'STAGE 3 — THE KITCHEN!';
      state.bannerTimer = 2.0;
      events |= EVENT_STAGE;
    }

    // --- spawning ---
    const cfg = stageConfig();
    state.knifeTimer -= dt;
    if (state.knifeTimer <= 0) { spawnKnife(); state.knifeTimer = cfg.knifeEvery * (0.8 + random() * 0.4); }
    state.fenceTimer -= dt;
    if (state.fenceTimer <= 0) {
      if (state.stage === 2 && random() < 0.4) spawnOven(); else spawnFence();
      state.fenceTimer = cfg.fenceEvery * (0.85 + random() * 0.3);
    }
    state.cornTimer -= dt;
    if (state.cornTimer <= 0) { spawnCorn(random() < 0.12); state.cornTimer = cfg.cornEvery * (0.8 + random() * 0.5); }
    state.hayTimer -= dt;
    if (state.hayTimer <= 0) { spawnHay(); state.hayTimer = 4.5 + random() * 3; }

    // --- move + collide items ---
    let stumble = false;
    for (let index = 0; index < pool.length; index += 1) {
      const item = pool[index];
      if (!item.active) continue;
      if (item.kind === KIND_KNIFE) item.y += item.speed * dt;
      else item.x -= state.speed * dt * (dashing ? 1.6 : 1);
      if (item.y > FIELD.height + 80 || item.x + item.width < -80) {
        if (item.kind === KIND_KNIFE && !item.scored && !harmless) {
          state.score += KNIFE.points;
          state.nearMiss += 1;
          if (state.nearMiss % 5 === 0) { state.score += 5; events |= EVENT_NEAR_MISS; }
        }
        item.active = false;
        continue;
      }
      if (harmless || player.hidden) continue;
      if (!overlaps(item, player)) continue;
      if (item.kind === KIND_CORN || item.kind === KIND_GOLDEN) {
        item.active = false;
        state.score += item.kind === KIND_GOLDEN ? CORN.goldenPoints : CORN.points;
        if (item.kind === KIND_GOLDEN) farmerApi.breathe(100);
        events |= EVENT_CORN;
      } else if (item.kind === KIND_FENCE || item.kind === KIND_OVEN) {
        // Running into a fence or the oven hurts; jumping clean over it is
        // the escape — the AABB overlap above already means the turkey did
        // not get above it.
        item.active = false;
        stumble = true;
        events |= hurt();
        if (events & EVENT_OVER) break;
      } else if (item.kind === KIND_KNIFE) {
        if (player.invulnerable === 0) {
          item.active = false;
          stumble = true;
          events |= hurt();
          if (events & EVENT_OVER) break;
        }
      }
    }

    // --- the farmer ---
    const caught = farmerApi.step(dt, player.hidden, state.stage, stumble);
    if (dashing) farmerApi.breathe(45 * dt);
    if (caught && farmerApi.farmer.state === FARMER_CAUGHT) {
      state.banner = 'SPOTTED! RUN!';
      state.bannerTimer = 1.0;
      events |= EVENT_SPOTTED | EVENT_OVER;
    }

    // --- escape ---
    if (state.distance >= ESCAPE_DISTANCE && !(events & EVENT_OVER)) {
      events |= EVENT_ESCAPED;
    }
    if (!harmless) state.score += scroll / 12;
    return events;
  }

  reset();
  return { state, reset, step, farmerApi };
}
