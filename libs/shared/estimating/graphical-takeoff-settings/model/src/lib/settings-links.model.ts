export enum SettingsLinks {
  takeoff = 'takeoff',
  symbolPoints = 'canvasSettings.symbolPointsSettings',
  keyboardShortcuts = 'keyboardShortcutsSettings.keyboardShortcuts',
  performance = 'performanceSettings.performance',
  styles = 'canvasSettings.stylesSettings',
  scales = 'scales',
}

export interface Link {
  name:string;
  template:string;
}

export interface SettingsSection {
  name:string;
  links :Link[];
}

