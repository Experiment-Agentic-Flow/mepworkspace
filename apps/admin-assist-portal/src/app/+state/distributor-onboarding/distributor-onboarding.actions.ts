import { Action } from "@ngrx/store";
import { CreateIntegration as CreateIntegrationModel } from "../../models/distributor-onboarding-service/requests/create-integration.model";
import { IntegrationCreated } from "../../models/distributor-onboarding-service/responses/integration-created.model";
import { CompanySummary } from "../../models/admin-assist-service/responses/company-summary.model";

export enum DistributorOnboardingActionTypes {
  OpenCreateIntegrationModal = '[Distributor Onboarding] Open Create Integration Modal',

  CreateIntegration = '[Distributor Onboarding] Create Integration',
  CreateIntegrationSuccess = '[Distributor Onboarding] Create Integration Success',
  CreateIntegrationFailure = '[Distributor Onboarding] Create Integration Failure'
}

export class OpenCreateIntegrationModal implements Action {
  readonly type = DistributorOnboardingActionTypes.OpenCreateIntegrationModal;
  constructor(public company: CompanySummary) {}
}

export class CreateIntegration implements Action {
  readonly type = DistributorOnboardingActionTypes.CreateIntegration;
  constructor(public request: CreateIntegrationModel) {}
}

export class CreateIntegrationSuccess implements Action {
  readonly type = DistributorOnboardingActionTypes.CreateIntegrationSuccess;
  constructor(public integrationCreated: IntegrationCreated) {}
}

export class CreateIntegrationFailure implements Action {
  readonly type = DistributorOnboardingActionTypes.CreateIntegrationFailure;
  constructor(public error: any) {}
}

export type DistributorOnboardingActionsUnion =
  | OpenCreateIntegrationModal
  | CreateIntegration
  | CreateIntegrationSuccess
  | CreateIntegrationFailure;
  