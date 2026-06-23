import * as AdminAssistActions from './shared.actions';

describe('Shared Actions', () => {
  it('should return show modal action', () => {
    const action = new AdminAssistActions.ShowModal();
    expect(action.type).toEqual('[Shared] Show Modal');
  });

  it('should return hide modal action', () => {
    const action = new AdminAssistActions.HideModal();
    expect(action.type).toEqual('[Shared] Hide Modal');
  });
});