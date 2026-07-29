import { Action } from '@ngrx/store';
import { Integration } from '../models/responses/integration.model';
import { GenerateReport } from '../models/requests/generate-report.model';
import { Report } from '../models/responses/report.model';
import { IntegrationDetails } from '../models/responses/integration-details.model';
import { CreateComment } from '../models/requests/create-comment.model';
import { PatchOperation } from '../models/requests/patch-operation.model';
import { Activity } from '../models/responses/activity.model';
import { CreateTransition } from '../models/requests/create-transition.model';
import { CreateTransitionStep } from '../models/requests/create-transition-step.model';

export enum DistributorOnboardingActionTypes {
  LoadIntegrations = '[Distributor Onboarding] Load Integrations',
  LoadIntegrationsSuccess = '[Distributor Onboarding] Load Integrations Success',
  LoadIntegrationsFailure = '[Distributor Onboarding] Load Integrations Failure',

  LoadIntegrationDetails = '[Distributor Onboarding] Load Integration Details',
  LoadIntegrationDetailsSuccess = '[Distributor Onboarding] Load Integration Details Success',
  LoadIntegrationDetailsFailure = '[Distributor Onboarding] Load Integration Details Failure',

  LoadActivities = '[Distributor Onboarding] Load Activities',
  LoadActivitiesSuccess = '[Distributor Onboarding] Load Activities Success',
  LoadActivitiesFailure = '[Distributor Onboarding] Load Activities Failure',

  AddComment = '[Distributor Onboarding] Add Comment',
  AddCommentSuccess = '[Distributor Onboarding] Add Comment Success',
  AddCommentFailure = '[Distributor Onboarding] Add Comment Failure',

  AddTransition = '[Distributor Onboarding] Add Transition',
  AddTransitionSuccess = '[Distributor Onboarding] Add Transition Success',
  AddTransitionFailure = '[Distributor Onboarding] Add Transition Failure',

  AddTransitionStep = '[Distributor Onboarding] Add Transition Step',
  AddTransitionStepSuccess = '[Distributor Onboarding] Add Transition Step Success',
  AddTransitionStepFailure = '[Distributor Onboarding] Add Transition Step Failure',

  ModifyComment = '[Distributor Onboarding] Modify Comment',
  ModifyCommentSuccess = '[Distributor Onboarding] Modify Comment Success',
  ModifyCommentFailure = '[Distributor Onboarding] Modify Comment Failure',

  ModifyTransition = '[Distributor Onboarding] Modify Transition',
  ModifyTransitionSuccess = '[Distributor Onboarding] Modify Transition Success',
  ModifyTransitionFailure = '[Distributor Onboarding] Modify Transition Failure',

  ModifyTransitionStep = '[Distributor Onboarding] Modify Transition Step',
  ModifyTransitionStepSuccess = '[Distributor Onboarding] Modify Transition Step Success',
  ModifyTransitionStepFailure = '[Distributor Onboarding] Modify Transition Step Failure',

  GenerateIntegrationsReport = '[Distributor Onboarding] Generate Integrations Report',
  GenerateIntegrationsReportSuccess = '[Distributor Onboarding] Generate Integrations Report Success',
  GenerateIntegrationsReportFailure = '[Distributor Onboarding] Generate Integrations Report Failure',

  ClearCache = '[Distributor Onboarding] Clear Cache',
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

export class LoadIntegrationDetails implements Action {
  readonly type = DistributorOnboardingActionTypes.LoadIntegrationDetails;
  constructor(public integrationId: string) {}
}

export class LoadIntegrationDetailsSuccess implements Action {
  readonly type = DistributorOnboardingActionTypes.LoadIntegrationDetailsSuccess;
  constructor(public integrationDetails: IntegrationDetails) {}
}

export class LoadIntegrationDetailsFailure implements Action {
  readonly type = DistributorOnboardingActionTypes.LoadIntegrationDetailsFailure;
  constructor(public error: any) {}
}

export class LoadActivities implements Action {
  readonly type = DistributorOnboardingActionTypes.LoadActivities;
  constructor(public integrationId: string) {}
}

export class LoadActivitiesSuccess implements Action {
  readonly type = DistributorOnboardingActionTypes.LoadActivitiesSuccess;
  constructor(public activities: Array<Activity>) {}
}

export class LoadActivitiesFailure implements Action {
  readonly type = DistributorOnboardingActionTypes.LoadActivitiesFailure;
  constructor(public error: any) {}
}

export class AddComment implements Action {
  readonly type = DistributorOnboardingActionTypes.AddComment;
  constructor(public request: CreateComment) {}
}

export class AddCommentSuccess implements Action {
  readonly type = DistributorOnboardingActionTypes.AddCommentSuccess;
  constructor(public commentId: string) {}
}

export class AddCommentFailure implements Action {
  readonly type = DistributorOnboardingActionTypes.AddCommentFailure;
  constructor(public error: any) {}
}

export class AddTransition implements Action {
  readonly type = DistributorOnboardingActionTypes.AddTransition;
  constructor(public request: CreateTransition) {}
}

export class AddTransitionSuccess implements Action {
  readonly type = DistributorOnboardingActionTypes.AddTransitionSuccess;
  constructor(public transitionId: string) {}
}

export class AddTransitionFailure implements Action {
  readonly type = DistributorOnboardingActionTypes.AddTransitionFailure;
  constructor(public error: any) {}
}

export class AddTransitionStep implements Action {
  readonly type = DistributorOnboardingActionTypes.AddTransitionStep;
  constructor(public request: CreateTransitionStep) {}
}

export class AddTransitionStepSuccess implements Action {
  readonly type = DistributorOnboardingActionTypes.AddTransitionStepSuccess;
  constructor(public transitionStepId: string) {}
}

export class AddTransitionStepFailure implements Action {
  readonly type = DistributorOnboardingActionTypes.AddTransitionStepFailure;
  constructor(public error: any) {}
}

export class ModifyComment implements Action {
  readonly type = DistributorOnboardingActionTypes.ModifyComment;
  constructor(
    public commentId: string,
    public request: Array<PatchOperation>
  ) {}
}

export class ModifyCommentSuccess implements Action {
  readonly type = DistributorOnboardingActionTypes.ModifyCommentSuccess;
}

export class ModifyCommentFailure implements Action {
  readonly type = DistributorOnboardingActionTypes.ModifyCommentFailure;
  constructor(public error: any) {}
}

export class ModifyTransition implements Action {
  readonly type = DistributorOnboardingActionTypes.ModifyTransition;
  constructor(
    public transitionId: string,
    public request: Array<PatchOperation>
  ) {}
}

export class ModifyTransitionSuccess implements Action {
  readonly type = DistributorOnboardingActionTypes.ModifyTransitionSuccess;
}

export class ModifyTransitionFailure implements Action {
  readonly type = DistributorOnboardingActionTypes.ModifyTransitionFailure;
  constructor(public error: any) {}
}

export class ModifyTransitionStep implements Action {
  readonly type = DistributorOnboardingActionTypes.ModifyTransitionStep;
  constructor(
    public transitionStepId: string,
    public request: Array<PatchOperation>
  ) {}
}

export class ModifyTransitionStepSuccess implements Action {
  readonly type = DistributorOnboardingActionTypes.ModifyTransitionStepSuccess;
}

export class ModifyTransitionStepFailure implements Action {
  readonly type = DistributorOnboardingActionTypes.ModifyTransitionStepFailure;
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

export class ClearCache implements Action {
  readonly type = DistributorOnboardingActionTypes.ClearCache;
}

export type DistributorOnboardingActionsUnion =
  | LoadIntegrations
  | LoadIntegrationsSuccess
  | LoadIntegrationsFailure
  | LoadIntegrationDetails
  | LoadIntegrationDetailsSuccess
  | LoadIntegrationDetailsFailure
  | LoadActivities
  | LoadActivitiesSuccess
  | LoadActivitiesFailure
  | AddComment
  | AddCommentSuccess
  | AddCommentFailure
  | AddTransition
  | AddTransitionSuccess
  | AddTransitionFailure
  | AddTransitionStep
  | AddTransitionStepSuccess
  | AddTransitionStepFailure
  | ModifyComment
  | ModifyCommentSuccess
  | ModifyCommentFailure
  | ModifyTransition
  | ModifyTransitionSuccess
  | ModifyTransitionFailure
  | ModifyTransitionStep
  | ModifyTransitionStepSuccess
  | ModifyTransitionStepFailure
  | GenerateIntegrationsReport
  | GenerateIntegrationsReportSuccess
  | GenerateIntegrationsReportFailure
  | ClearCache;
