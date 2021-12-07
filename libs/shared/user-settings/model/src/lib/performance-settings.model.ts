export type PerformanceLevels = 'Default' | 'Faster' | 'Fastest' | 'Custom';

export interface PerformanceSettings extends CanvasRenderSettings {
  performanceLevel: PerformanceLevels;
}

export interface CanvasRenderSettings {
  useCaching: boolean;
  isSkip: boolean;
  isKeepCaching: boolean;
  cacheDuration: number; //duration in milliseconds
}
