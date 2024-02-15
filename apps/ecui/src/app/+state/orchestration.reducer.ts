import * as SymbolPointsAction from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { Action, createReducer, on } from '@ngrx/store';
import * as OrchestrationAction from './orchestration.actions';

export interface ActionWithFeatureFlag {
  flag: string;
  action: Action;
  isExecuted: boolean;
}

export const ORCHESTRATION_FEATURE_KEY = 'orchestration';

export interface OrchestrationState {
  actionsWithFeatureFlag: ActionWithFeatureFlag[];
}

export interface OrchestrationPartialState {
  readonly [ORCHESTRATION_FEATURE_KEY]: OrchestrationState;
}

export const initialState: OrchestrationState = {
  actionsWithFeatureFlag: [
    {
      flag: 'TruEst_LC_SymbolPoints',
      action: SymbolPointsAction.loadSymbolPoints(),
      isExecuted: false,
    },
    {
      flag: 'TruEst_LC_SymbolPoints',
      action: SymbolPointsAction.loadSelectedSymbolPointIds(),
      isExecuted: false,
    },
    {
      flag: 'TruEst_LC_CustomSymbolPoints',
      action: SymbolPointsAction.loadCompanySelectedSymbolPointIds(),
      isExecuted: false,
    },
  ],
};

export const reducer = createReducer(
  initialState,
  on(OrchestrationAction.doWorkBehindFeatureFlag, (state) => ({
    ...state,
    actionsWithFeatureFlag: initialState.actionsWithFeatureFlag,
  })),
  on(OrchestrationAction.executeActionWithFeatureFlag, (state, action) => {
    const actionIndex = state.actionsWithFeatureFlag.findIndex((x) => x.action.type === action.payload.action.type);
    const actionToChange = state.actionsWithFeatureFlag[actionIndex];

    const updatedAction: ActionWithFeatureFlag = {
      ...actionToChange,
      isExecuted: true,
    };

    const actionsWithFeatureFlagUpdated = [...state.actionsWithFeatureFlag];
    actionsWithFeatureFlagUpdated[actionIndex] = updatedAction;

    return {
      ...state,
      actionsWithFeatureFlag: actionsWithFeatureFlagUpdated,
    };
  })
);
