import { Action } from "@ngrx/store";
import { Integration } from "../models/responses/integration.model";
import { GenerateReport } from "../models/requests/generate-report.model";
import { Report } from "../models/responses/report.model";

export enum DistributorOnboardingActionTypes {
  LoadIntegrations = '[Distributor Onboarding] Load Integrations',
  LoadIntegrationsSuccess = '[Distributor Onboarding] Load Integrations Success',
  LoadIntegrationsFailure = '[Distributor Onboarding] Load Integrations Failure',

  GenerateIntegrationsReport = '[Distributor Onboarding] Generate Integrations Report',
  GenerateIntegrationsReportSuccess = '[Distributor Onboarding] Generate Integrations Report Success',
  GenerateIntegrationsReportFailure = '[Distributor Onboarding] Generate Integrations Report Failure'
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

export class GenerateIntegrationsReport implements Action {
  readonly type = DistributorOnboardingActionTypes.GenerateIntegrationsReport;
  constructor(public request: GenerateReport) {}
}

export class GenerateIntegrationsReportSuccess implements Action {
  readonly type = DistributorOnboardingActionTypes.GenerateIntegrationsReportSuccess;
  constructor(public report: Array<Report>) {}
}

export class GenerateIntegrationsReportFailure implements Action {
  readonly type = DistributorOnboardingActionTypes.GenerateIntegrationsReportFailure;
  constructor(public error: any) {}
}

export type DistributorOnboardingActionsUnion =
  | LoadIntegrations
  | LoadIntegrationsSuccess
  | LoadIntegrationsFailure
  | GenerateIntegrationsReport
  | GenerateIntegrationsReportSuccess
  | GenerateIntegrationsReportFailure;