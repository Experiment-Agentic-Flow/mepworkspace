import { createAction, props, Action } from '@ngrx/store';

export const InitDistribution = createAction('[HangersInitialize] InitDistribution', props<{ successAction: Action; }>());

export const InitDistributionFailed = createAction('[HangersInitialize] InitDistributionFailed', props<{ nullParams: Array<string> }>());

export const InitDistributionSuccess = createAction('[HangersInitialize] InitDistributionSuccess',
  props<{
    accessToken: string;
    sessionId: string;
    calcKey: string;
    platformURL: string;
    successAction: Action;
  }>()
);

export const InitDistributionNoAction = createAction('[HangersInitialize] InitDistributionNoAction');

// used in sw-prepare-configurator.ts onInit() -> used in sw-prepare.resolver.ts -> used in app-routing.module.ts from app at 'prepare' route