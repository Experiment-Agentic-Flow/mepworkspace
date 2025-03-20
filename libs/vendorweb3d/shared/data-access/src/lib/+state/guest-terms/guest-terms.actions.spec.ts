import * as GuestTermsActions from './guest-terms.actions';

describe('Guest Terms Actions', () => {
  it('should set guest terms action with payload', () => {
    const value = true;
    const action = GuestTermsActions.setGuestTerms({ value: value });
    expect(action.type).toBe('[Guest Terms] Set Guest Terms');
    expect(action.value).toBe(value);
  });

  it('should create guestTermsEffectsInit action', () => {
    const action = GuestTermsActions.guestTermsEffectsInit();
    expect(action.type).toBe('[Guest Terms] Init');
  });
});
