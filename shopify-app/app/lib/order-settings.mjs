/**
 * Display the existing infill multipliers in ascending percentage order.
 * Leaves all other settings in their current positions and does not change data.
 */
const PERCENT_BY_KEY = new Map([20, 40, 60, 80, 100].map((n) => [`infill_multiplier_${n}`, n]));

export function orderGlobalSettings(settings) {
  const sortedInfill = settings
    .filter((setting) => PERCENT_BY_KEY.has(setting.key))
    .sort((a, b) => PERCENT_BY_KEY.get(a.key) - PERCENT_BY_KEY.get(b.key));
  let nextInfill = 0;
  return settings.map((setting) =>
    PERCENT_BY_KEY.has(setting.key) ? sortedInfill[nextInfill++] : setting
  );
}
