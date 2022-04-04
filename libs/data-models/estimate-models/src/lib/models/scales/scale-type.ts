export const ISO_IMPERIAL_SCALE_ID = 'e069df0a16734ac69cdf3f6551949';
export const ISO_METRIC_SCALE_ID = 'e069df0a16734ac69cdf3f6551940';
export enum ScaleType {
  Metric,
  Imperial,
  Custom,
  Calibrated,
  NoScale
}

//Note: Old ScaleTypes, during migration we need to plan mapping accordingly
// export enum SCALE_TYPE {
//   Architectural = 0,
//   Engineering = 1,
//   Metric = 2,
//   Calibrated = 3,
//   NoScale = 4
// }