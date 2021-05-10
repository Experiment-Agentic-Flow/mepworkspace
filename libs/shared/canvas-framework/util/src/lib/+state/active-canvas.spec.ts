import ActiveCanvas from './active-canvas';
import { ActiveKeys } from './active-keys';

describe('Active Canvas', () => {
  describe('isPolarActive()', function () {
    [
      { toggle: true, override: true, expected: false },
      { toggle: true, override: false, expected: true },
      { toggle: false, override: true, expected: true },
      { toggle: false, override: false, expected: false },
    ].forEach((testCase) =>
      it(`should return true if toggle is ${testCase.toggle} and override is ${testCase.override}`, function () {
        ActiveCanvas.polarMode = testCase.toggle;
        ActiveKeys.keys.active = testCase.override ? 'Control' : '';

        expect(ActiveCanvas.isPolarActive()).toBe(testCase.expected);
      })
    );
  });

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
