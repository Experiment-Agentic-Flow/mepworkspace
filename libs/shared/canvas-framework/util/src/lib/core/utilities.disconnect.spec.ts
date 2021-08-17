import { ActiveKeys } from '../+state/active-keys';
import { DisconnectUtils } from './utilities.disconnect';

describe('DisconnectUtils', () => {
  describe('isDisconnectActive', () => {
    [
      { activeKey: 'g', expected: true },
      { activeKey: 'another', expected: false },
    ].forEach((testCase) => {
      it(`should return ${testCase.expected} if ActiveKeys.keys.active = '${testCase.activeKey}'`, () => {
        ActiveKeys.keys.active = testCase.activeKey;

        expect(DisconnectUtils.isDisconnectActive()).toBe(testCase.expected);
      });
    });
  });
});
