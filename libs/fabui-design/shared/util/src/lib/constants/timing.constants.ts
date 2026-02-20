export const UI_TIMING = {
  immediate: 0,
  tiny: 50,
  short: 100,
  medium: 150,
  panelCloseAnimation: 300,
} as const;

export const VIEWER_TIMING = {
  geometryStabilizationMaxWaitMs: 15000,
  geometryStabilizationPollMs: 500,
  geometryStabilizationStableReadings: 3,
} as const;
