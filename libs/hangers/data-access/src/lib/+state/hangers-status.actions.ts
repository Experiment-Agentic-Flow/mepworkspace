/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createAction } from '@ngrx/store';

export const PollDistributionStart = createAction('[HangersStatus] PollDistributionStart');

export const PollDistributionStatus = createAction('[HangersStatus] PollDistributionStatus');

export const PollDistributionProgress = createAction('[HangersStatus] PollDistributionProgress');

export const PollDistributionSuccess = createAction('[HangersStatus] PollDistributionSuccess');

export const PollDistributionFinished = createAction('[HangersStatus] PollDistributionFinished');

export const PollDistributionCanceled = createAction('[HangersStatus] PollDistributionCanceled');

export const PollDistributionCanceledNoWarnings = createAction('[HangersStatus] PollDistributionCanceledNoWarnings');

export const PollDistributionCanceledSuccess = createAction('[HangersStatus] PollDistributionCanceledSuccess');

export const PollCancel = createAction('[HangersStatus] PollCancel');

export const NoAction = createAction(
    'NoAction',
);