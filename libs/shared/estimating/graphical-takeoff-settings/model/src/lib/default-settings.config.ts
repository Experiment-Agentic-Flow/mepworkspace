import { CanvasSettings, PointTexts, SegmentLengths, verticalLength, VerticalLengths } from "./canvas-settings.model";
import { KeyboardShortcuts } from "./keyboard-shortcuts.model";
import { PerformanceSettings } from "./performance-settings.model";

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
    },
    performanceSettings: defaultPerformanceData,
    keyboardShortcuts: null,
  };