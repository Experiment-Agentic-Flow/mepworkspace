import { Scale } from '@hcworkspace/data-models/estimate-models';

export default class Config {
  /**
   *
   */
  constructor() {}

  static CANVAS_DIMENSIONS = { width: 0, height: 0, scale: 1, x: 0, y: 0 };

  static SCREEN_DPI = 96;
  static DRAWING_DPI = 96;
  static DPCM = 37.795276;
  static CMMULTIPLIER = 2.54;
  static DECIMALS = 2;
  static SCALEMULTIPLIER = 1;
  static PANSTEP = 25;

  static DRAWINGSCALE: Scale = Config.getDefaultScale();

  static ELEVATION_INDICATOR = {
    above: [0, 0],
    below: [4, 4],
  };

  static SELECT_SHADOW = {
    color: 'rgba(0, 67, 123, 0.9)',
    blur: 10,
    offsetX: 0,
    offsetY: 0,
    affectStroke: true,
  };

  static UNLINKED_SHADOW = {
    color: 'rgba(0, 83, 239, 0.9)',
    blur: 6,
    offsetX: 0,
    offsetY: 0,
    affectStroke: true,
  };

  static snapAngles = [0, 45, 90, 135, 180, 225, 270, 315, 360];
  static showAdderAndElevation = true;
  static renderShadows = true;
  static showStaticContextMenu = false;

  static keybindings = {
    uncount: 'Shift',
    disconnect: 'g',
    polar: 'Control',
  };

  static showSegmentLength = true;
  static perimeter: string = '';
  static area: string = '';
  static loadScreen: any;
  static completeLoad: any;

  static allowCanvasEdits: boolean = false;

  static getDefaultScale(): Scale {
    return {
      id: 'defaultscale',
      name: 'noScaleText',
      scaleType: 'NoScale',
      screenLength: 1,
      screenUoM: {
        id: 'defaultuom1',
        name: 'Inches',
        abbreviation: 'In',
        isMetric: false,
      },
      drawingLength: 10,
      drawingUoM: {
        id: 'defaultuom2',
        name: 'Feet',
        abbreviation: 'ft',
        isMetric: false,
      },
    };
  }

  init(config: any) {}
}
