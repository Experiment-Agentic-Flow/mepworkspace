/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createAction, props } from '@ngrx/store';

export const StartApplyModel = createAction(
    'StartApplyModel',
    props<{spinnerLabel: string, spinnerVisible: boolean }>()
);

export const PollApplyModel = createAction(
    'PollApplyModel',
);

export const PollApplyModelProgress = createAction(
    'PollApplyModelProgress',
    props<{progressStatus: string }>()
);

export const ApplyModelSuccess = createAction(
    'ApplyModelSuccess'
);

export const ApplyModelIgnore = createAction(
    'ApplyModelIgnore'  
);

export const ApplyModelFailed = createAction(
    'ApplyModelFailed'
);

export const ApplyModelFinished = createAction(
    'ApplyModelFinished',
    props<{spinnerLabel: string, spinnerVisible: boolean }>()
);

export const ApplyModelCanceled = createAction(
    'ApplyModelCanceled'
);