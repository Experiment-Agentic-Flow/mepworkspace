/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * Static test data for create-estimate.spec.ts.
 *
 * All hardcoded values used in form interactions are centralised here so that
 * a single change propagates to every assertion that relies on the same value.
 */
export const CREATE_ESTIMATE_DATA = {
  /** Job size entered into the Size field (raw string as typed by the user). */
  jobSize: '1000',

  /**
   * Expected formatted display value of jobSize inside the Estimate Info panel.
   * DevExtreme formats "1000" → "1,000" (or "1.000" in some locales).
   */
  jobSizeFormatted: /^1[,.]000$/,

  /** Unit option selected from the Units SelectBox. */
  jobUnit: 'ton',
} as const;
