// SauceDemo's public demo accounts (listed on its login page) — not real credentials.
export const PASSWORD = 'secret_sauce';

export const users = {
  standard: 'standard_user',
  lockedOut: 'locked_out_user',
  /** Built-in defects: broken sort, wrong images/details, broken last-name field. */
  problem: 'problem_user',
  performanceGlitch: 'performance_glitch_user',
  error: 'error_user',
  visual: 'visual_user',
} as const;

export type Username = (typeof users)[keyof typeof users];

export const customer = { firstName: 'Katrina', lastName: 'Yatco', postalCode: '1226' };

/** SauceDemo charges 8% tax on the item total. */
export const TAX_RATE = 0.08;
