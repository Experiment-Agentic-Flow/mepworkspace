import { Action, createReducer, on } from '@ngrx/store';
import * as annotationsActions from '@hcworkspace/shared/annotations/data-access';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import * as MccaActions from '@hcworkspace/hcui/mcaa/data-access';
import * as OrchestrationAction from './orchestration.actions';
import * as UserSettingsActions from '@hcworkspace/shared/user-settings/data-access';
import * as SymbolPointsAction from '@hcworkspace/shared/symbol-points/data-access';
import * as ScalesAction from '@hcworkspace/shared/scales/data-access';

// OrchestrationState is used to manage actions which have to be dispatched based on a feature flag in the login+customer selection process
// Each action with feature flag is described by the flag name, a typed action that represents the action dispatched in case a flag is true and a flag that indicates if the action was executed (initially set to false)
// When an action with feature flag is handled (with executeActionWithFeatureFlag action), the state will be updated by changing the isExecuted property to true for the executed action
// The boolean value of a flag is checked in effects, so all the actions that use a feature flag in the login+customer selection process must be set in the initialState->actionsWithFeatureFlag array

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
      flag: 'TruEst_LC_Settings',
      action: SymbolPointsAction.loadSymbolPoints(),
      isExecuted: false,
    },
    {
      flag: 'TruEst_LC_Settings',
      action: SymbolPointsAction.loadSelectedSymbolPointIds(),
      isExecuted: false,
    }, 
    {
      flag: 'TruEst_LC_Settings',
      action: ScalesAction.loadScales(),
      isExecuted: false,
    },    
    {
      flag: 'TruEst_MCAA_Labor',
      action: MccaActions.authenticateMcaaTokenOnLogin(),
      isExecuted: false,
    },
    {
      flag: 'TruEst_NewTakeoff',
      action: annotationsActions.loadAnnotationsTemplate(),
      isExecuted: false,
    },
    {
      flag: 'TruEst_Dev_BaseWBS',
      action: WbsActions.loadWbsReferenceData(),
      isExecuted: false,
    },
    {
      flag: 'TruEst_LC_Settings',
      action: UserSettingsActions.LoadUserSettings(),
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
