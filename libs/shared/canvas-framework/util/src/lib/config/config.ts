import { ISO_IMPERIAL_SCALE_ID, ISO_METRIC_SCALE_ID } from '@hcworkspace/shared/canvas-framework/model';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';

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

  static readonly PNG_IMAGE_DPI = 150; // assuming PNG image used for pattern search uses this DPI
  static readonly SVG_IMAGE_DPI = 96;
  //see https://mozilla.github.io/pdf.js/examples/#:~:text=size%20in%20pixels%28-,72DPI,-%29%20and%20initial%20rotation
  static readonly DEFAULT_PDF_DPI = 72;

  static readonly MAX_ZOOM_LEVEL = 5;

  // The drawing used to load at the center of the canvas with the size 300 with 150,
  // see https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/pull-requests/7857/diff#libs/shared/canvas-framework/util/src/lib/canvas-manager.ts?f=855.
  // We need to keep this center 150 by 75, otherwise the annotations would not be aligned with the drawing.
  static readonly DEFAULT_CENTER_TOP = 75;
  static readonly DEFAULT_CENTER_LEFT = 150;

  static DRAWINGSCALE: Scale = Config.getDefaultScale();

  static isIsoScale(scaleId: string): boolean {
    return [ISO_IMPERIAL_SCALE_ID, ISO_METRIC_SCALE_ID].includes(scaleId);
  }

  static isValidScale(scale: Scale): boolean {
    return Config.isIsoScale(scale.id) || scale.scaleType !== ScaleType.NoScale;
  }

  static ELEVATION_INDICATOR = {
    above: [0, 0],
    below: [3, 2],
  };

  static snapAngles = [0, 45, 90, 135, 180, 225, 270, 315, 360];
  static showAdderAndElevation = true;
  static renderShadows = true;

  static showSegmentLength = true;
  static showPointText = true;
  static perimeter: string = '';
  static area: string = '';
  static loadScreen: any;
  static completeLoad: any;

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
