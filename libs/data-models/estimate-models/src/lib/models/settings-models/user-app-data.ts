import { CanvasSettings } from './canvas-settings';
import { PerformanceSettings } from './performance-settings';

export interface UserAppData {
  canvasSettings?: CanvasSettings;
  performanceSettings?: PerformanceSettings;
}