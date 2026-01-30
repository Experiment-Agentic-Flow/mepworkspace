import * as AdminAssistActions from "./admin-assist.actions";

describe('Admin Assist Actions', () => {
  it('should return reset distributor summary cache action', () => {
    const action = new AdminAssistActions.ResetDistributorSummaryCache();
    expect(action.type).toEqual('[Admin Assist] Reset Distributor Summary Cache');
  });

   it('should return reset search results cache action', () => {
    const action = new AdminAssistActions.ResetSearchResultsCache();
    expect(action.type).toEqual('[Admin Assist] Reset Search Results Cache');
  });

  it('should return load distributors summary action', () => {
    const action = new AdminAssistActions.LoadDistributorSummary();
    expect(action.type).toEqual('[Admin Assist] Load Distributor Summary');
  });

  it('should return load distributor summary success action', () => {
    const action = new AdminAssistActions.LoadDistributorSummarySuccess(undefined);
    expect(action.type).toEqual('[Admin Assist] Load Distributor Summary Success');
  });

  it('should return load distributor summary failure action', () => {
    const action = new AdminAssistActions.LoadDistributorSummaryFailure(undefined);
    expect(action.type).toEqual('[Admin Assist] Load Distributor Summary Failure');
  });

  it('should return search distributor branches action', () => {
    const action = new AdminAssistActions.SearchDistributorBranches(undefined);
    expect(action.type).toEqual('[Admin Assist] Search Distributor Branches');
  });

  it('should return search distributor branches success action', () => {
    const action = new AdminAssistActions.SearchDistributorBranchesSuccess(undefined);
    expect(action.type).toEqual('[Admin Assist] Search Distributor Branches Success');
  });

  it('should return search distributor branches failure action', () => {
    const action = new AdminAssistActions.SearchDistributorBranchesFailure(undefined);
    expect(action.type).toEqual('[Admin Assist] Search Distributor Branches Failure');
  });
});