import { Action } from "@ngrx/store";
import { Integration } from "../models/responses/integration.model";

export enum DistributorOnboardingActionTypes {
  LoadIntegrations = '[Distributor Onboarding] Load Integrations',
  LoadIntegrationsSuccess = '[Distributor Onboarding] Load Integrations Success',
  LoadIntegrationsFailure = '[Distributor Onboarding] Load Integrations Failure'
}

export class LoadIntegrations implements Action {
  readonly type = DistributorOnboardingActionTypes.LoadIntegrations;
}

export class LoadIntegrationsSuccess implements Action {
  readonly type = DistributorOnboardingActionTypes.LoadIntegrationsSuccess;
  constructor(public integrations: Array<Integration>) {}
}

export class LoadIntegrationsFailure implements Action {
  readonly type = DistributorOnboardingActionTypes.LoadIntegrationsFailure;
  constructor(public error: any) {}
}

export type DistributorOnboardingActionsUnion =
  | LoadIntegrations
  | LoadIntegrationsSuccess
  | LoadIntegrationsFailure;