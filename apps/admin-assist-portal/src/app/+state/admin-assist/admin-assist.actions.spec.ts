import * as AdminAssistActions from "./admin-assist.actions";

describe('Admin Assist Actions', () => {
  it('should return reset distributors summary cache action', () => {
    const action = new AdminAssistActions.ResetDistributorsSummaryCache();
    expect(action.type).toEqual('[Admin Assist] Reset Distributors Summary Cache');
  });

  it('should return load distributors summary action', () => {
    const action = new AdminAssistActions.LoadDistributorsSummary();
    expect(action.type).toEqual('[Admin Assist] Load Distributors Summary');
  });

  it('should return load distributors summary success action', () => {
    const action = new AdminAssistActions.LoadDistributorsSummarySuccess(undefined);
    expect(action.type).toEqual('[Admin Assist] Load Distributors Summary Success');
  });

  it('should return load distributors summary failure action', () => {
    const action = new AdminAssistActions.LoadDistributorsSummaryFailure(undefined);
    expect(action.type).toEqual('[Admin Assist] Load Distributors Summary Failure');
  });
});