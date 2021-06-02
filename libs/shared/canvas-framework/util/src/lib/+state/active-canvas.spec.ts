import ActiveCanvas from './active-canvas';
import { ActiveKeys } from './active-keys';

describe('Active Canvas', () => {

  describe(`text objects' styles`, () => {
    Object.entries({
      fontSize: 14,
      fontStyle: 'bold',
      padding: 5,
      backgroundColor: '#ffffff',
      selectable: false,
    }).forEach(([styleKey, styleValue]) => {
      ['line1Text'].forEach((textObjectName) => {
        it(`${textObjectName} should have ${styleKey} = ${styleValue}`, () => {
          expect(ActiveCanvas[textObjectName][styleKey]).toEqual(styleValue);
        });
      });
    });

    Object.entries({
      fontSize: 16,
      fontStyle: 'bold',
      padding: 6,
      backgroundColor: '#ffffff',
      selectable: false,
    }).forEach(([styleKey, styleValue]) => {
      ['polygonAreaText', 'polygonLengthText', 'circleLengthText', 'circleAreaText', 'rectangleLengthText', 'rectangleAreaText'].forEach(
        (textObjectName) => {
          it(`${textObjectName} should have ${styleKey} = ${styleValue}`, () => {
            expect(ActiveCanvas[textObjectName][styleKey]).toEqual(styleValue);
          });
        }
      );
    });
  });
});
