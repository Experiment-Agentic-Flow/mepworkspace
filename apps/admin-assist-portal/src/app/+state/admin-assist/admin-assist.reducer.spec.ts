import { DistributorsSummary } from "../../models/distributors-summary.model";
import { SummaryCounters } from "../../models/summary-counters.model";
import { LoadDistributorsSummaryFailure, LoadDistributorsSummarySuccess, ResetDistributorsSummaryCache } from "./admin-assist.actions";
import { adminAssistInitialState, adminAssistReducer, AdminAssistState } from "./admin-assist.reducer";

describe('AdminAssistReducer', () => {
  let mockDistributorsSummary = {
    lastRefreshedDateTimeUtc: new Date().toString(),
    summaryCounters: [
      { counterType: 'TotalDistributors', counterValue: 150 },
      { counterType: 'ActiveDistributors', counterValue: 120 },
      { counterType: 'InactiveDistributors', counterValue: 30 }
    ] as Array<SummaryCounters>
  } as DistributorsSummary;

  class FakeState implements AdminAssistState {
    distributorsSummary: DistributorsSummary | null;
  }

  beforeEach(() => {});

  it('should return init state', () => {
    const action = {} as any;
    const newState = adminAssistReducer(undefined, action);

    expect(newState).toEqual(adminAssistInitialState);
  });

  it('should set the distributorsSummary object in state if the LoadDistributorsSummarySuccess action is dispatched', () => {
    const initial = adminAssistInitialState;
    const action = new LoadDistributorsSummarySuccess(mockDistributorsSummary);
    const newState = adminAssistReducer(initial, action);

    expect(newState.distributorsSummary).toEqual(mockDistributorsSummary);
  });

  it('should clear the distributorsSummary object in state if the LoadDistributorsSummaryFailure action is dispatched', () => {
    const fake = new FakeState();
    fake.distributorsSummary = mockDistributorsSummary;

    const action = new LoadDistributorsSummaryFailure(null);
    const newState = adminAssistReducer(fake, action);
    
    expect(newState.distributorsSummary).toEqual(null);
  });

  it('should clear the distributorsSummary object in state if the ResetDistributorsSummaryCache action is dispatched', () => {
    const fake = new FakeState();
    fake.distributorsSummary = mockDistributorsSummary;

    const action = new ResetDistributorsSummaryCache();
    const newState = adminAssistReducer(fake, action);
    
    expect(newState.distributorsSummary).toEqual(null);
  });
});