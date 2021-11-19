export type PerformanceLevels = 'Default' | 'Faster' | 'Fastest' | 'Custom';

export interface PerformanceSettings {
    performanceLevel: PerformanceLevels;
    useCaching: boolean;
    isSkip: boolean;
    isKeepCaching: boolean;
    cacheDuration: number; //duration in milliseconds
}
