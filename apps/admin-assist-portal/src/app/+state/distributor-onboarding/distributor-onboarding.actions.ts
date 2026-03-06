import { Action } from "@ngrx/store";
import { CreateIntegration as CreateIntegrationRequest } from "../../models/distributor-onboarding-service/requests/create-integration.model";
import { IntegrationCreated } from "../../models/distributor-onboarding-service/responses/integration-created.model";

export enum DistributorOnboardingActionTypes {
  CreateIntegration = '[Distributor Onboarding] Create Integration',
  CreateIntegrationSuccess = '[Distributor Onboarding] Create Integration Success',
  CreateIntegrationFailure = '[Distributor Onboarding] Create Integration Failure'
}

export class CreateIntegration implements Action {
  readonly type = DistributorOnboardingActionTypes.CreateIntegration;
  constructor(public request: CreateIntegrationRequest) {}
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
  | CreateIntegration
  | CreateIntegrationSuccess
  | CreateIntegrationFailure;
  