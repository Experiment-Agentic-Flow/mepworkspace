import { createAction, props } from '@ngrx/store';
import { ActionWithFeatureFlag } from './orchestration.reducer';

export const navigateToEstimates = createAction('[Orchestration] Navigate to estimates');
export const navigateToCustomers = createAction('[Orchestration] Navigate to customers');
export const sendGainsightInfo = createAction('[Orchestration] Send Gainsight Info');
export const checkNextActionWithFeatureFlag = createAction('[Orchestration] Check Next Action With Feature Flag');

export const executeActionWithFeatureFlag = createAction(
  '[Orchestration] Execute Action With Feature Flag',
  props<{ payload: ActionWithFeatureFlag }>()
);

export const doWorkBehindFeatureFlag = createAction('[Orchestration] Do Work Behind Feature Flag');
export const workBehindFeatureFlagDone = createAction('[Orchestration] Work Behind Feature Flag Done');

export const loginAndCustomerSetupDone = createAction('[Orchestration] Login And Customer Setup Done');
