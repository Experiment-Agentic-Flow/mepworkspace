import * as UploadsActions from './home-page.actions';

describe('HomePage Actions', () => {
  it('should create homePageEffectsInit action', () => {
    const action = UploadsActions.homePageEffectsInit();
    expect(action.type).toBe('[HomePage] Init');
  });
});
