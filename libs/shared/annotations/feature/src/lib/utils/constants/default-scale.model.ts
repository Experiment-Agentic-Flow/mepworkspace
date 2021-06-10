export function getDefaultScale (noScaleText) {
  return {  id: 'defaultscale',
    identifier: {},
    name: noScaleText,
    scaleType: 'NoScale',
    screenLength: 1,
    order: 0,
    screenUoM: {
      id: 'defaultuom1',
      name: 'Inches',
      abbreviation: 'In',
      isMetric: false
    },
    drawingLength: 10,
    drawingUoM: {
      id: 'defaultuom2',
      name: 'Feet',
      abbreviation: 'ft',
      isMetric: false
    }}
}