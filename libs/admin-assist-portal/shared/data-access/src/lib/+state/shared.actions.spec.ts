import * as AdminAssistActions from './shared.actions';

describe('Shared Actions', () => {
  it('should return show modal action', () => {
    const action = new AdminAssistActions.ShowModal(undefined as any);
    expect(action.type).toEqual('[Shared] Show Modal');
  });

  it('should return on submit action', () => {
    const action = new AdminAssistActions.OnSubmit();
    expect(action.type).toEqual('[Shared] On Submit');
  });

  it('should return on cancel action', () => {
    const action = new AdminAssistActions.OnCancel();
    expect(action.type).toEqual('[Shared] On Cancel');
  });

  it('should return reset modal action', () => {
    const action = new AdminAssistActions.ResetModal();
    expect(action.type).toEqual('[Shared] Reset Modal');
  });
});
