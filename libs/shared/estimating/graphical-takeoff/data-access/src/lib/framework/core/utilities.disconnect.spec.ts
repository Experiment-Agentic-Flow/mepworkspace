import { DisconnectUtils } from './utilities.disconnect';

describe('DisconnectUtils', () => {
  describe('isDisconnectActive', () => {
    [
      { isDisconnectIsActive: true, expected: true },
      { isDisconnectIsActive: false, expected: false }
    ].forEach((testCase) =>
      it(`should return ${testCase.expected} if DisconnectUtils.isDisconnectIsActive is ${testCase.isDisconnectIsActive} `, function () {
        DisconnectUtils.isDisconnectIsActive = testCase.isDisconnectIsActive;

        expect(DisconnectUtils.isDisconnectActive()).toBe(testCase.expected);
      })
    );
  });
});
