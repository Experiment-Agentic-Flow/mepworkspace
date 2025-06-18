import { UncountUtils } from './utilities.uncount';

describe('UncountUtils', () => {
  describe('isUncountActive', () => {
    [
      { override: true, toggle: true, expected: false },
      { override: false, toggle: true, expected: true },
      { override: true, toggle: false, expected: true },
      { override: false, toggle: false, expected: false },
    ].forEach((testCase) =>
      it(`should return ${testCase.expected} if override is ${testCase.override} and toggle is ${testCase.toggle}  `, function () {
        UncountUtils.override = testCase.override;
        UncountUtils.toggle = testCase.toggle;
        expect(UncountUtils.isUncountActive()).toBe(testCase.expected);
      })
    );
  });
});
