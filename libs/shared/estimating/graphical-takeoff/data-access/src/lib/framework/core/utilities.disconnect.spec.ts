import { DisconnectUtils } from './utilities.disconnect';

describe('DisconnectUtils', () => {
  describe('isDisconnectActive', () => {
    [
      { override: true, toggle: true, expected: false },
      { override: false, toggle: true, expected: true },
      { override: true, toggle: false, expected: true },
      { override: false, toggle: false, expected: false },
    ].forEach((testCase) =>
      it(`should return ${testCase.expected} if override is ${testCase.override} and toggle is ${testCase.toggle}  `, function () {
        DisconnectUtils.override = testCase.override;
        DisconnectUtils.toggle = testCase.toggle;
        expect(DisconnectUtils.isDisconnectActive()).toBe(testCase.expected);
      })
    );
  });
});
