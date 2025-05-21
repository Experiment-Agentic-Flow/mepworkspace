import { CanvasSettings, PointTexts, SegmentLengths, verticalLength, VerticalLengths } from './canvas-settings.model';
import { KEY_BINDING_ACTION, KeyboardShortcuts } from './keyboard-shortcuts.model';
import { PerformanceSettings } from './performance-settings.model';

export const defaultPerformanceData: PerformanceSettings = {
  performanceLevel: 'Default',
  useCaching: false,
  isSkip: false,
  isKeepCaching: false,
  cacheDuration: 500,
};

export const defaultData: {
  canvasSettings: CanvasSettings;
  performanceSettings: PerformanceSettings;
  keyboardShortcuts: KeyboardShortcuts;
} = {
  canvasSettings: {
    verticalLength: verticalLength.adder,
    adderValue: 0,
    showOnCanvas: true,
    showSegmentLength: SegmentLengths.showWhenSelected,
    showVerticalLength: VerticalLengths.showAlways,
    showPointText: PointTexts.showAlways,
    polarSettings: {
      polarCountEnabled: false,
      angleInterval: 45,
    },
    showOutline: true,
    outlineColor: '#fbad26',
    strokeWidth: 3,
    maxZoomLevel: 5,
    crossHairEnabled: false,
    polarModeEnabled: false,
  },
  performanceSettings: defaultPerformanceData,
  keyboardShortcuts: null,
};

export const defaultKeyboardShortcuts = {
  [KEY_BINDING_ACTION.pan]: 'p',
  [KEY_BINDING_ACTION.select]: 's',
  [KEY_BINDING_ACTION.count]: 'c',
  [KEY_BINDING_ACTION.length]: 'l',
  [KEY_BINDING_ACTION.polygon]: 'a',
  [KEY_BINDING_ACTION.search]: 'f',
  [KEY_BINDING_ACTION.disconnect]: 'g',
  [KEY_BINDING_ACTION.uncount]: 'shift',
  [KEY_BINDING_ACTION.polar]: 'ctrl',
  [KEY_BINDING_ACTION.undo]: 'ctrl+z',
  [KEY_BINDING_ACTION.cancelRun]: 'esc',
  [KEY_BINDING_ACTION.copy]: 'ctrl+c',
  [KEY_BINDING_ACTION.paste]: 'ctrl+v',
  [KEY_BINDING_ACTION.fitToWindow]: 'ctrl+0',
  [KEY_BINDING_ACTION.crosshairs]: 'h',
  [KEY_BINDING_ACTION.addToRun]: 'ctrl+a',
  [KEY_BINDING_ACTION.nextDrawing]: 'pagedown',
  [KEY_BINDING_ACTION.previousDrawing]: 'pageup',
  [KEY_BINDING_ACTION.previouslySelectedDrawing]: 'left',
  [KEY_BINDING_ACTION.nextSelectedDrawing]: 'right',
  [KEY_BINDING_ACTION.setActiveLayer]: 'shift+l',
  [KEY_BINDING_ACTION.setActiveStyle]: 'shift+s',
  [KEY_BINDING_ACTION.toggleAddersAndElevations]: 'space',
  [KEY_BINDING_ACTION.renameDrawing]: 'f2',
};
