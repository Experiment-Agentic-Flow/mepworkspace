import { Action, createReducer, on } from '@ngrx/store';

import * as annotationsActions from '@hcworkspace/shared/annotations/data-access';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import * as MccaActions from '@hcworkspace/hcui/mcaa/data-access';
import * as OrchestrationAction from './orchestration.actions';

export interface ActionWithFeatureFlag {
  flag: string;
  action: Action;
  isExecuted: boolean;
}

export const orchestrationFeatureKey = 'orchestration';

export interface OrchestrationState {
  actionsWithFeatureFlag: ActionWithFeatureFlag[];
}

export interface OrchestrationPartialState {
  readonly [orchestrationFeatureKey]: OrchestrationState;
}

export const initialState: OrchestrationState = {
  actionsWithFeatureFlag: [
    {
      flag: 'TruEst_MCAA_Labor',
      action: MccaActions.authenticateMcaaTokenOnLogin(),
      isExecuted: false,
    },
    {
      flag: 'TruEst_NewGraphicalTakeoff',
      action: annotationsActions.loadAnnotationsTemplate(),
      isExecuted: false,
    },
    {
      flag: 'TruEst_Dev_BaseWBS',
      action: WbsActions.loadWbsReferenceData(),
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
