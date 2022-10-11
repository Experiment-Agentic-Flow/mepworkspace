import { CanvasSettings } from './canvas-settings.model';
import { KeyboardShortcuts } from './keyboard-shortcuts.model';
import { PerformanceSettings } from './performance-settings.model';

export interface GraphicalTakeoffSettings {
  canvasSettings?: CanvasSettings;
  performanceSettings?: PerformanceSettings;
  keyboardShortcuts?: KeyboardShortcuts;
}
