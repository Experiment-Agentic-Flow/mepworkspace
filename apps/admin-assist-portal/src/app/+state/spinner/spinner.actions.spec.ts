import * as AdminAssistActions from "./spinner.actions";

describe('Spinner Actions', () => {
  it('should return show spinner action', () => {
    const action = new AdminAssistActions.ShowSpinner();
    expect(action.type).toEqual('[Spinner] Show Spinner');
  });

   it('should return hide spinner action', () => {
    const action = new AdminAssistActions.HideSpinner();
    expect(action.type).toEqual('[Spinner] Hide Spinner');
  });
});