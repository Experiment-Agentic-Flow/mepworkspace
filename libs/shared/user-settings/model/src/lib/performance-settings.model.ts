export type PerformanceLevels = 'Default' | 'Faster' | 'Fastest' | 'Custom';

export interface CanvasRenderSettings {
  useCaching: boolean;
  isSkip: boolean;
  isKeepCaching: boolean;
  cacheDuration: number; //duration in milliseconds
}

export interface PerformanceSettings extends CanvasRenderSettings {
  performanceLevel: PerformanceLevels;
}
