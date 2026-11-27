// Farmer Bram, the chaser. He runs in from the left edge and his gap to the
// turkey is the game's real health bar: stumble and he gains, hide and he
// loses you, reach the kitchen door and he corners you with a lunge.
// States: CHASE (steady gain, faster per stage), SEARCH (turkey hidden — he
// slows, scans, and drifts back), CORNER (stage 3, near the door: short
// lunges that close the gap fast), CAUGHT (he has the turkey).
export const FARMER_CHASE = 'chase';
export const FARMER_SEARCH = 'search';
export const FARMER_CORNER = 'corner';
export const FARMER_CAUGHT = 'caught';

export function createFarmer() {
  const farmer = {
    state: FARMER_CHASE,
    // Gap in pixels between the farmer and the turkey. 0 = caught.
    gap: 320,
    searchTimer: 0,
    lungeTimer: 0,
    lunge: 0,
    x: 0,
    bob: 0,
  };

  function reset() {
    farmer.state = FARMER_CHASE;
    farmer.gap = 320;
    farmer.searchTimer = 0;
    farmer.lungeTimer = 0;
    farmer.lunge = 0;
    farmer.bob = 0;
  }

  /**
   * One fixed step. `hidden` is true while the turkey is tucked behind hay.
   * `stage` is 0, 1 or 2. Returns true the moment the farmer catches the turkey.
   */
  function step(dt, hidden, stage, stumble) {
    farmer.bob += dt * 9;
    if (farmer.state === FARMER_CAUGHT) return true;
    if (stumble) farmer.gap -= 30;
    if (hidden) {
      if (farmer.state !== FARMER_SEARCH) { farmer.state = FARMER_SEARCH; farmer.searchTimer = 1.6; }
      farmer.searchTimer -= dt;
      farmer.gap = Math.min(420, farmer.gap + 90 * dt);
      if (farmer.searchTimer <= 0) farmer.state = FARMER_CHASE;
    } else if (stage === 2) {
      farmer.state = FARMER_CORNER;
      farmer.lungeTimer -= dt;
      if (farmer.lungeTimer <= 0) { farmer.lunge = 1; farmer.lungeTimer = 1.4; }
      if (farmer.lunge > 0) {
        farmer.gap -= 80 * dt * farmer.lunge;
        farmer.lunge = Math.max(0, farmer.lunge - dt * 2.2);
      } else {
        farmer.gap -= (12 + stage * 4) * dt;
      }
    } else {
      farmer.state = FARMER_CHASE;
      farmer.gap -= (12 + stage * 5) * dt;
    }
    if (farmer.gap <= 0) {
      farmer.gap = 0;
      farmer.state = FARMER_CAUGHT;
      return true;
    }
    return false;
  }

  /** A clean dodge or a golden corn buys breathing room. */
  function breathe(amount) { farmer.gap = Math.min(420, farmer.gap + amount); }

  return { farmer, reset, step, breathe };
}
