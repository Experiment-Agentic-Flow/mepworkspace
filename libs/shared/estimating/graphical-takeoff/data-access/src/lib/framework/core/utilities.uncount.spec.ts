import { UncountUtils } from './utilities.uncount';

describe('UncountUtils', () => {
  describe('isUncountActive', () => {
    [
      { isUncountedIsActive: true, expected: true },
      { isUncountedIsActive: false, expected: false }
    ].forEach((testCase) =>
      it(`should return ${testCase.expected} if UncountUtils.isUncountedIsActive is ${testCase.isUncountedIsActive} `, function () {
        UncountUtils.isUncountedIsActive = testCase.isUncountedIsActive;

        expect(UncountUtils.isUncountActive()).toBe(testCase.expected);
      })
    );
  });
});
