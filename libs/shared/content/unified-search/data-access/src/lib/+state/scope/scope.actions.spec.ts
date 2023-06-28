import { createAction } from '@ngrx/store';
import { createActionWithScope, isScopeAction } from './scope.actions';

describe('isScopeAction', () => {
  [
    { action: null, isScoped: false },
    { action: undefined, isScoped: false },
    { action: createAction('[TESTING] MOCK_ACTION_NO_SCOPE'), isScoped: false },
    { action: createActionWithScope('scope', createAction('[TESTING] MOCK_ACTION')), isScoped: true },
  ].forEach((testCase) => {
    it(`should ONLY identify actions with a scopeKey as a scope action`, () => {
      if (isScopeAction(testCase.action)) {
        expect(testCase.isScoped).toBeTruthy();
      } else {
        expect(testCase.isScoped).toBeFalsy();
      }
    });
  });
});
