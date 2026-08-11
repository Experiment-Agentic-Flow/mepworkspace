import { PointTexts, SegmentLengths, verticalLength, VerticalLengths } from './canvas-settings.model';
import { KEY_BINDING_ACTION, KeyboardShortcutTriggerOption } from './keyboard-shortcuts.model';
import { PerformanceSettings } from './performance-settings.model';
import { UserCompanySettings } from './user-company-settings.model';

const INITIAL_DRAWING_DEFAULT_OVERLAY_COLOR = '#A10000';
const REVISED_DRAWING_DEFAULT_OVERLAY_COLOR = '#012394';

export const defaultPerformanceData: PerformanceSettings = {
  performanceLevel: 'Default',
  useCaching: false,
  isSkip: false,
  isKeepCaching: false,
  cacheDuration: 500,
};

export const defaultData: UserCompanySettings = {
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
    unlinkedTakeoffOpacity: 40,
  },
  performanceSettings: defaultPerformanceData,
  keyboardShortcuts: null,
  overlaySettings: {
    initialDrawingColor: INITIAL_DRAWING_DEFAULT_OVERLAY_COLOR,
    revisedDrawingColor: REVISED_DRAWING_DEFAULT_OVERLAY_COLOR,
  },
};

export const defaultKeyboardShortcuts = {
  [KEY_BINDING_ACTION.pan]: { key: 'p', triggerOption: KeyboardShortcutTriggerOption.press },
  [KEY_BINDING_ACTION.select]: { key: 's', triggerOption: KeyboardShortcutTriggerOption.press },
  [KEY_BINDING_ACTION.rectangularWorkspace]: {
    key: 'alt+shift+w',
    triggerOption: KeyboardShortcutTriggerOption.press,
  },
  [KEY_BINDING_ACTION.polygonWorkspace]: {
    key: 'alt+shift+p',
    triggerOption: KeyboardShortcutTriggerOption.press,
  },
  [KEY_BINDING_ACTION.count]: { key: 'c', triggerOption: KeyboardShortcutTriggerOption.press },
  [KEY_BINDING_ACTION.length]: { key: 'l', triggerOption: KeyboardShortcutTriggerOption.press },
  [KEY_BINDING_ACTION.polygon]: { key: 'a', triggerOption: KeyboardShortcutTriggerOption.press },
  [KEY_BINDING_ACTION.search]: { key: 'f', triggerOption: KeyboardShortcutTriggerOption.press },
  [KEY_BINDING_ACTION.disconnect]: { key: 'g', triggerOption: KeyboardShortcutTriggerOption.hold },
  [KEY_BINDING_ACTION.uncount]: { key: 'shift', triggerOption: KeyboardShortcutTriggerOption.hold },
  [KEY_BINDING_ACTION.polar]: { key: 'ctrl', triggerOption: KeyboardShortcutTriggerOption.hold },
  [KEY_BINDING_ACTION.undo]: { key: 'ctrl+z', triggerOption: KeyboardShortcutTriggerOption.press },
  [KEY_BINDING_ACTION.cancelRun]: { key: 'esc', triggerOption: KeyboardShortcutTriggerOption.press },
  [KEY_BINDING_ACTION.copy]: { key: 'ctrl+c', triggerOption: KeyboardShortcutTriggerOption.press },
  [KEY_BINDING_ACTION.paste]: { key: 'ctrl+v', triggerOption: KeyboardShortcutTriggerOption.press },
  [KEY_BINDING_ACTION.fitToWindow]: { key: 'shift+1', triggerOption: KeyboardShortcutTriggerOption.press },
  [KEY_BINDING_ACTION.crosshairs]: { key: 'h', triggerOption: KeyboardShortcutTriggerOption.press },
  [KEY_BINDING_ACTION.addToRun]: { key: 'ctrl+a', triggerOption: KeyboardShortcutTriggerOption.press },
  [KEY_BINDING_ACTION.nextDrawing]: { key: 'pagedown', triggerOption: KeyboardShortcutTriggerOption.press },
  [KEY_BINDING_ACTION.previousDrawing]: {
    key: 'pageup',
    triggerOption: KeyboardShortcutTriggerOption.press,
  },
  [KEY_BINDING_ACTION.previouslySelectedDrawing]: {
    key: 'left',
    triggerOption: KeyboardShortcutTriggerOption.press,
  },
  [KEY_BINDING_ACTION.nextSelectedDrawing]: {
    key: 'right',
    triggerOption: KeyboardShortcutTriggerOption.press,
  },
  [KEY_BINDING_ACTION.setActiveLayer]: {
    key: 'shift+l',
    triggerOption: KeyboardShortcutTriggerOption.press,
  },
  [KEY_BINDING_ACTION.setActiveStyle]: {
    key: 'shift+s',
    triggerOption: KeyboardShortcutTriggerOption.press,
  },
  [KEY_BINDING_ACTION.toggleAddersAndElevations]: {
    key: 'space',
    triggerOption: KeyboardShortcutTriggerOption.press,
  },
  [KEY_BINDING_ACTION.renameDrawing]: { key: 'f2', triggerOption: KeyboardShortcutTriggerOption.press },
  [KEY_BINDING_ACTION.lineHighlighter]: { key: 'alt+h', triggerOption: KeyboardShortcutTriggerOption.press },
  [KEY_BINDING_ACTION.freehandHighlighter]: { key: 'alt+f', triggerOption: KeyboardShortcutTriggerOption.press },
  [KEY_BINDING_ACTION.pen]: { key: 'alt+p', triggerOption: KeyboardShortcutTriggerOption.press },
  [KEY_BINDING_ACTION.dimension]: { key: 'alt+d', triggerOption: KeyboardShortcutTriggerOption.press },
  [KEY_BINDING_ACTION.note]: { key: 'alt+n', triggerOption: KeyboardShortcutTriggerOption.press },
  [KEY_BINDING_ACTION.rectangle]: { key: 'alt+r', triggerOption: KeyboardShortcutTriggerOption.press },
  [KEY_BINDING_ACTION.circle]: { key: 'alt+c', triggerOption: KeyboardShortcutTriggerOption.press },
  [KEY_BINDING_ACTION.arrow]: { key: 'alt+a', triggerOption: KeyboardShortcutTriggerOption.press },
  [KEY_BINDING_ACTION.actualSize]: { key: 'ctrl+0', triggerOption: KeyboardShortcutTriggerOption.press },
  [KEY_BINDING_ACTION.textSearch]: { key: 'ctrl+f', triggerOption: KeyboardShortcutTriggerOption.press },
};
