import ActiveCanvas from '../+state/active-canvas';
import { ActiveKeys } from '../+state/active-keys';
import Config from '../config/config';
import { PolarUtilties } from './utilities.polar';

describe('Active Canvas', () => {
  describe('isPolarActive()', function () {
    [
      { toggle: true, override: true, expected: false },
      { toggle: true, override: false, expected: true },
      { toggle: false, override: true, expected: true },
      { toggle: false, override: false, expected: false },
    ].forEach((testCase) =>
      it(`should return true if toggle is ${testCase.toggle} and override is ${testCase.override}`, function () {
        Config.keybindings.polar = 'Control';
        ActiveCanvas.polarMode = testCase.toggle;
        ActiveKeys.keys.active = testCase.override ? 'Control' : '';

        expect(PolarUtilties.isPolarActive()).toBe(testCase.expected);
      })
    );
  });
});
