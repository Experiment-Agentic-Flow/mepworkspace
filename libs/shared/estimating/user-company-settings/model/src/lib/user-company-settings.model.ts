import { CanvasSettings } from './canvas-settings.model';
import { KeyboardShortcuts } from './keyboard-shortcuts.model';
import { PerformanceSettings } from './performance-settings.model';
import { OverlaySettings } from './overlay-settings.model';

export interface UserCompanySettings {
  canvasSettings?: CanvasSettings;
  performanceSettings?: PerformanceSettings;
  keyboardShortcuts?: KeyboardShortcuts;
  overlaySettings?: OverlaySettings;
}
