import { Scale, ScaleType } from '@hcworkspace/data-models/estimate-models';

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
  static RASTER_IMAGE_DPI = 150 // assuming PNG image used for pattern search uses this DPI

  static DRAWINGSCALE: Scale = Config.getDefaultScale();

  static ELEVATION_INDICATOR = {
    above: [0, 0],
    below: [3, 2],
  };

  static snapAngles = [0, 45, 90, 135, 180, 225, 270, 315, 360];
  static showAdderAndElevation = true;
  static renderShadows = true;

  static keybindings = {
    uncount: 'Shift',
    disconnect: 'g',
    polar: 'Control',
  };

  static showSegmentLength = true;
  static showPointText = true;
  static perimeter: string = '';
  static area: string = '';
  static loadScreen: any;
  static completeLoad: any;

  static allowCanvasEdits: boolean = false;

  static getDefaultScale(): Scale {
    return {
      id: 'defaultscale',
      name: 'noScaleText',
      scaleType: ScaleType.NoScale,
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
