/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createAction, props } from '@ngrx/store';

export const StoreSettings = createAction('[HangersStart] StoreSettings', props<{ option: string; value: any }>());

export const UploadSettings = createAction('[HangersStart] UploadSettings');

export const StartDistribution = createAction('[HangersStart] StartDistribution', props<{ sessionId?: string }>());

export const StartDistributionSuccess = createAction('[HangersStart] StartDistributionSuccess');

export const StartDistributionCanceled = createAction('[HangersStart] StartDistributionCanceled');

export const NavigateToProgress = createAction('[HangersStart] NavigateToProgress');

export const NavigateToProgressSuccess = createAction('[HangersStart] NavigateToProgressSuccess');
