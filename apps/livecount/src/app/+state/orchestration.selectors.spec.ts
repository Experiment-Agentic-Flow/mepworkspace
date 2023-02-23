import { orchestrationQuery } from './orchestration.selectors';

describe('Orchestration Selectors', () => {
  it('should select the feature state', () => {
    const expectedState = {
      actionsWithFeatureFlag: [
        {
          flag: 'TruEst_LC_Feature_Flag',
          action: <any>{},
          isExecuted: false,
        },
      ],
    };
    const storeState = {
      orchestration: expectedState,
    };

    const result = orchestrationQuery.getOrchestrationState(storeState);

    expect(result).toEqual(expectedState);
  });

  it('should select the actionsWithFeatureFlag from state', () => {
    const expectedState = {
      actionsWithFeatureFlag: [
        {
          flag: 'TruEst_LC_Feature_Flag',
          action: <any>{},
          isExecuted: false,
        },
      ],
    };
    const storeState = {
      orchestration: expectedState,
    };

    const result = orchestrationQuery.getActionsWithFeatureFlag(storeState);

    expect(result).toEqual(expectedState.actionsWithFeatureFlag);
  });
});
