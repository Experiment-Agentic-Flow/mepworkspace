import { Injectable } from '@angular/core';
import { DistributorOnboardingState } from './distributor-onboarding.reducer';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import { distributorOnboardingQuery } from './distributor-onboarding.selectors';
import {
  AddComment,
  AddTransition,
  AddTransitionStep,
  AddTransitionSuccess,
  DistributorOnboardingActionTypes,
  GenerateIntegrationsReport,
  GenerateIntegrationsReportSuccess,
  LoadActivities,
  LoadIntegrationDetails,
  LoadIntegrations,
  ModifyComment,
  ModifyTransition,
  ModifyTransitionStep,
  ClearCache,
} from './distributor-onboarding.actions';
import { GenerateReport } from '../models/requests/generate-report.model';
import { map, Observable } from 'rxjs';
import { CreateComment } from '../models/requests/create-comment.model';
import { PatchOperation } from '../models/requests/patch-operation.model';
import { CreateTransition } from '../models/requests/create-transition.model';
import { CreateTransitionStep } from '../models/requests/create-transition-step.model';

@Injectable({
  providedIn: 'root',
})
export class DistributorOnboardingFacade {
  integrations$ = this.store.select(distributorOnboardingQuery.getIntegrations);
  integrationDetails$ = this.store.select(distributorOnboardingQuery.getIntegrationDetails);
  activities$ = this.store.select(distributorOnboardingQuery.getActivities);

  integrationsReport$ = this.actions$.pipe(
    ofType(DistributorOnboardingActionTypes.GenerateIntegrationsReportSuccess),
    map((action: GenerateIntegrationsReportSuccess) => action.report)
  );

  isAddCommentSuccess$ = this.actions$.pipe(
    ofType(DistributorOnboardingActionTypes.AddCommentSuccess)
  ) as Observable<void>;
  isAddCommentFailure$ = this.actions$.pipe(
    ofType(DistributorOnboardingActionTypes.AddCommentFailure)
  ) as Observable<void>;
  isAddTransitionSuccess$ = this.actions$.pipe(
    ofType(DistributorOnboardingActionTypes.AddTransitionSuccess)
  ) as Observable<AddTransitionSuccess>;
  isAddTransitionFailure$ = this.actions$.pipe(
    ofType(DistributorOnboardingActionTypes.AddTransitionFailure)
  ) as Observable<void>;
  isAddTransitionStepSuccess$ = this.actions$.pipe(
    ofType(DistributorOnboardingActionTypes.AddTransitionStepSuccess)
  ) as Observable<void>;
  isAddTransitionStepFailure$ = this.actions$.pipe(
    ofType(DistributorOnboardingActionTypes.AddTransitionStepFailure)
  ) as Observable<void>;
  isModifyCommentSuccess$ = this.actions$.pipe(
    ofType(DistributorOnboardingActionTypes.ModifyCommentSuccess)
  ) as Observable<void>;
  isModifyCommentFailure$ = this.actions$.pipe(
    ofType(DistributorOnboardingActionTypes.ModifyCommentFailure)
  ) as Observable<void>;
  isModifyTransitionSuccess$ = this.actions$.pipe(
    ofType(DistributorOnboardingActionTypes.ModifyTransitionSuccess)
  ) as Observable<void>;
  isModifyTransitionFailure$ = this.actions$.pipe(
    ofType(DistributorOnboardingActionTypes.ModifyTransitionFailure)
  ) as Observable<void>;
  isModifyTransitionStepSuccess$ = this.actions$.pipe(
    ofType(DistributorOnboardingActionTypes.ModifyTransitionStepSuccess)
  ) as Observable<void>;
  isModifyTransitionStepFailure$ = this.actions$.pipe(
    ofType(DistributorOnboardingActionTypes.ModifyTransitionStepFailure)
  ) as Observable<void>;
  isLoadIntegrationsFailure$ = this.actions$.pipe(
    ofType(DistributorOnboardingActionTypes.LoadIntegrationsFailure)
  ) as Observable<void>;
  isLoadIntegrationDetailsFailure$ = this.actions$.pipe(
    ofType(DistributorOnboardingActionTypes.LoadIntegrationDetailsFailure)
  ) as Observable<void>;
  isLoadActivitiesFailure$ = this.actions$.pipe(
    ofType(DistributorOnboardingActionTypes.LoadActivitiesFailure)
  ) as Observable<void>;
  isGenerateIntegrationsReportFailure$ = this.actions$.pipe(
    ofType(DistributorOnboardingActionTypes.GenerateIntegrationsReportFailure)
  ) as Observable<void>;

  constructor(
    private store: Store<{ state: DistributorOnboardingState }>,
    private actions$: Actions
  ) {}

  createComment(request: CreateComment) {
    this.store.dispatch(new AddComment(request));
  }

  createTransition(request: CreateTransition) {
    this.store.dispatch(new AddTransition(request));
  }

  createTransitionStep(request: CreateTransitionStep) {
    this.store.dispatch(new AddTransitionStep(request));
  }

  updateComment(commentId: string, request: Array<PatchOperation>) {
    this.store.dispatch(new ModifyComment(commentId, request));
  }

  updateTransition(transitionId: string, request: Array<PatchOperation>) {
    this.store.dispatch(new ModifyTransition(transitionId, request));
  }

  updateTransitionStep(transitionStepId: string, request: Array<PatchOperation>) {
    this.store.dispatch(new ModifyTransitionStep(transitionStepId, request));
  }

  getIntegrations() {
    this.store.dispatch(new LoadIntegrations());
  }

  getIntegrationDetails(integrationId: string) {
    this.store.dispatch(new LoadIntegrationDetails(integrationId));
  }

  getActivities(integrationId: string) {
    this.store.dispatch(new LoadActivities(integrationId));
  }

  generateIntegrationsReport(request: GenerateReport) {
    this.store.dispatch(new GenerateIntegrationsReport(request));
  }

  clearCache() {
    this.store.dispatch(new ClearCache());
  }
}
