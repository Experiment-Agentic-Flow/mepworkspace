import ActiveCanvas from '../+state/active-canvas';
import { DisconnectUtils } from './utilities.disconnect';

describe('DisconnectUtils', () => {
  describe('isDisconnectActive', () => {
    [
      { isDisconnectIsActive: true, expected: true },
      { isDisconnectIsActive: false, expected: false }
    ].forEach((testCase) =>
      it(`should return ${testCase.expected} if ActiveCanvas.isDisconnectIsActive is ${testCase.isDisconnectIsActive} `, function () {
        ActiveCanvas.isDisconnectIsActive = testCase.isDisconnectIsActive;

        expect(DisconnectUtils.isDisconnectActive()).toBe(testCase.expected);
      })
    );
  });
});
