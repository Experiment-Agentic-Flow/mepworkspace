import ActiveCanvas from './active-canvas';

describe('Active Canvas', () => {
  describe(`text objects' styles`, () =>
    Object.entries({
      fontSize: 16,
      fontStyle: 'bold',
      padding: 6,
      backgroundColor: '#ffffff',
      selectable: false,
    }).forEach(([styleKey, styleValue]) => {
      ['polygonAreaText', 'circleLengthText', 'circleAreaText', 'rectangleLengthText', 'rectangleAreaText'].forEach(
        (textObjectName) => {
          it(`${textObjectName} should have ${styleKey} = ${styleValue}`, () => {
            expect(ActiveCanvas[textObjectName][styleKey]).toEqual(styleValue);
          });
        }
      );
    }));
});
