export const REBALANCE_DAYS = 30;
export const BOT_START_TIME_NY = { hour: 20, minute: 0 };

export const RUN_START = { hours: 19, minutes: 59 };
export const RUN_END = { hours: 20, minutes: 5 };

/** Live strategy defaults. The regime log overrides the ATR multiplier when present. */
export const MAX_POSITIONS = 1;
export const MOMENTUM_THRESHOLD = 0.08;
export const TREND_SMA_DAYS = 200;
export const ATR_MULTIPLIER_BULLISH = 5.5;
export const ATR_MULTIPLIER_BEARISH = 3.0;
export const REENTRY_COOLDOWN_DAYS = 5;
