/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createAction, props } from '@ngrx/store';

export const InitDistribution = createAction(
  '[HangersInitialize] InitDistribution'
);

export const InitDistributionFailure = createAction(
  '[HangersInitialize] InitDistributionFailure',
  props<{ nullParams: Array<string> }>()
);

export const InitDistributionSuccess = createAction(
  '[HangersInitialize] InitDistributionSuccess',
  props<{
    accessToken: string;
    sessionId: string;
    distributionKey: string;
    platformURL: string;
  }>()
);

export const InitDistributionNoAction = createAction('[HangersInitialize] InitDistributionNoAction');