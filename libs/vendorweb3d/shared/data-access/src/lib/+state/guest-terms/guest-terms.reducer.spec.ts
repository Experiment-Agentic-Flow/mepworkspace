import { Action } from '@ngrx/store';
import * as GuestTermsActions from './guest-terms.actions';
import { initialGuestTermsState, guestTermsReducer } from './guest-terms.reducer';

describe('Guest Terms Reducer', () => {
  it('should return the initial state', () => {
    const action = {} as Action;
    const result = guestTermsReducer(
      {
        acceptedGuestTerms: false,
      },
      action
    );

    expect(result).toStrictEqual(initialGuestTermsState);
  });

  describe('Set Accepted guest terms', () => {
    it('should set accepted guest terms', () => {
      const action = GuestTermsActions.setGuestTerms({
        value: true,
      });

      const result = guestTermsReducer(initialGuestTermsState, action);
      expect(result.acceptedGuestTerms).toEqual(true);
    });

    it('should set null value', () => {
      const action = GuestTermsActions.setGuestTerms({ value: null });
      const result = guestTermsReducer(initialGuestTermsState, action);
      expect(result.acceptedGuestTerms).toBeNull();
    });
  });
});
