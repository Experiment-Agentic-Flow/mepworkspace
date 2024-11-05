import { GUEST_TERMS_FEATURE_KEY, GuestTermsState } from './guest-terms.reducer';
import { selectGuestTermsState, guestTermsQuery } from './guest-terms.selectors';

describe('Guest Terms Selectors', () => {
  it('selectGuestTermsState should select the state', () => {
    const mockGuestTermsState: GuestTermsState = {
      acceptedGuestTerms: false,
    };

    const state = {
      [GUEST_TERMS_FEATURE_KEY]: mockGuestTermsState,
    };

    const result = selectGuestTermsState(state);
    expect(result).toBe(mockGuestTermsState);
  });

  it('selectGuestTermsState should select guest terms', () => {
    const mockGuestTermsState: GuestTermsState = {
      acceptedGuestTerms: true,
    };

    const state = {
      [GUEST_TERMS_FEATURE_KEY]: mockGuestTermsState,
    };

    const result = guestTermsQuery.selectAcceptedGuestTermsData(state);
    expect(result).toBe(mockGuestTermsState.acceptedGuestTerms);
  });
});
