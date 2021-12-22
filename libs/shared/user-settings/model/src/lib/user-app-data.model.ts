import { CanvasSettings } from './canvas-settings.model';
import { PerformanceSettings } from './performance-settings.model';

export interface UserAppData {
  canvasSettings?: CanvasSettings;
  performanceSettings?: PerformanceSettings;
}
