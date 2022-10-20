import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';

export function getDefaultScale(noScaleText): Scale {
  return {
    id: 'defaultscale',
    name: noScaleText,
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
