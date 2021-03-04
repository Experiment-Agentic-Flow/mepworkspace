import { reducer, ActionWithFeatureFlag, OrchestrationState, initialState } from './orchestration.reducer';
import * as OrchestrationActions from './orchestration.actions';

describe('Orchestration Reducer', () => {
  it('should set isExecuted on true for a specific action on executeActionWithFeatureFlag action', () => {
    const actionToExecute: ActionWithFeatureFlag = {
      flag: 'New_Flag',
      action: <any>{},
      isExecuted: false,
    };

    const currentState: OrchestrationState = { actionsWithFeatureFlag: [actionToExecute] };
    const action = OrchestrationActions.executeActionWithFeatureFlag({ payload: actionToExecute });

    const newState = reducer(currentState, action);

    const expectedAction: ActionWithFeatureFlag = {
      flag: 'New_Flag',
      action: <any>{},
      isExecuted: true,
    };
    expect(newState.actionsWithFeatureFlag).toEqual([expectedAction]);
  });

  it('should reset state to initial value on executeActionWithFeatureFlag action', () => {
    const actionToExecute: ActionWithFeatureFlag = {
      flag: 'New_Flag',
      action: <any>{},
      isExecuted: true,
    };

    const currentState: OrchestrationState = { actionsWithFeatureFlag: [actionToExecute] };
    const action = OrchestrationActions.doWorkBehindFeatureFlag();

    const newState = reducer(currentState, action);

    expect(newState.actionsWithFeatureFlag).toEqual(initialState.actionsWithFeatureFlag);
  });
});
