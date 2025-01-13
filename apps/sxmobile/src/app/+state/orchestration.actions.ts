import { createAction } from '@ngrx/store';

export const sendGainsightInfo = createAction('[Orchestration] Send Gainsight Info');
export const navigateToHome = createAction('[Orchestration] Navigate to home');

export const loadTSOLicense = createAction('[License] Load TSO License');
export const loadTSOLicenseSuccess = createAction('[License] Load TSO License Success');
export const loadTSOLicenceFailure = createAction('[License] Load TSO License Failure');

export const customerFromTSOLicense = createAction('[License] Customer created from TSO License');

export const syncAccountInTSO = createAction('[License] Sync Account In TSO');
export const syncAccountInTSOSuccess = createAction('[License] Sync Account In TSO Success');
export const syncAccountInTSOFailure = createAction('[License] Sync Account In TSO Failure');
