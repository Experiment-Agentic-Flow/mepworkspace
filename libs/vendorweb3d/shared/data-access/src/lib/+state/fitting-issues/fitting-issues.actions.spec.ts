import * as FittingIssuesActions from './fitting-issues.actions';

describe('FittingIssuesActions Actions', () => {
  it('should create fittingIssuesActionsInit action', () => {
    const action = FittingIssuesActions.fittingIssuesEffectsInit();
    expect(action.type).toBe('[Fitting Issues] Init');
  });
});
