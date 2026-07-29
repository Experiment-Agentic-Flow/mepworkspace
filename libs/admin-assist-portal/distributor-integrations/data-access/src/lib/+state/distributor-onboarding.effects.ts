import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { DistributorOnboardingService } from '../services/distributor-onboarding.service';
import {
  AddComment,
  AddCommentFailure,
  AddCommentSuccess,
  AddTransition,
  AddTransitionFailure,
  AddTransitionStep,
  AddTransitionStepFailure,
  AddTransitionStepSuccess,
  AddTransitionSuccess,
  DistributorOnboardingActionTypes,
  GenerateIntegrationsReport,
  GenerateIntegrationsReportFailure,
  GenerateIntegrationsReportSuccess,
  LoadActivities,
  LoadActivitiesFailure,
  LoadActivitiesSuccess,
  LoadIntegrationDetails,
  LoadIntegrationDetailsFailure,
  LoadIntegrationDetailsSuccess,
  LoadIntegrationsFailure,
  LoadIntegrationsSuccess,
  ModifyComment,
  ModifyCommentFailure,
  ModifyCommentSuccess,
  ModifyTransition,
  ModifyTransitionFailure,
  ModifyTransitionStep,
  ModifyTransitionStepFailure,
  ModifyTransitionStepSuccess,
  ModifyTransitionSuccess,
} from './distributor-onboarding.actions';
import { catchError, map, of, switchMap } from 'rxjs';
import { CommentCreated } from '../models/responses/comment-created.model';
import { HttpResponse } from '@angular/common/http';
import { TransitionCreated } from '../models/responses/transition-created.model';
import { TransitionStepCreated } from '../models/responses/transition-step-created.model';

@Injectable()
export class DistributorOnboardingEffects {
  constructor(
    private actions$: Actions,
    private distributorOnboardingService: DistributorOnboardingService
  ) {}

  addComment$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorOnboardingActionTypes.AddComment),
      switchMap((action: AddComment) => {
        return this.distributorOnboardingService.createComment(action.request).pipe(
          map((commentCreated: CommentCreated) => {
            if (commentCreated) {
              return new AddCommentSuccess(commentCreated.commentId);
            } else {
              return new AddCommentFailure('Failed to add comment.');
            }
          }),
          catchError((error) => {
            console.error('Add Comment Error:', error);
            return of(new AddCommentFailure(error));
          })
        );
      })
    )
  );

  addTransition$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorOnboardingActionTypes.AddTransition),
      switchMap((action: AddTransition) => {
        return this.distributorOnboardingService.createTransition(action.request).pipe(
          map((transitionCreated: TransitionCreated) => {
            if (transitionCreated) {
              return new AddTransitionSuccess(transitionCreated.transitionId);
            } else {
              return new AddTransitionFailure('Failed to add transition.');
            }
          }),
          catchError((error) => {
            console.error('Add Transition Error:', error);
            return of(new AddTransitionFailure(error));
          })
        );
      })
    )
  );

  addTransitionStep$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorOnboardingActionTypes.AddTransitionStep),
      switchMap((action: AddTransitionStep) => {
        return this.distributorOnboardingService.createTransitionStep(action.request).pipe(
          map((transitionStepCreated: TransitionStepCreated) => {
            if (transitionStepCreated) {
              return new AddTransitionStepSuccess(transitionStepCreated.transitionStepId);
            } else {
              return new AddTransitionStepFailure('Failed to add transition step.');
            }
          }),
          catchError((error) => {
            console.error('Add Transition Step Error:', error);
            return of(new AddTransitionStepFailure(error));
          })
        );
      })
    )
  );

  modifyComment$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorOnboardingActionTypes.ModifyComment),
      switchMap((action: ModifyComment) => {
        return this.distributorOnboardingService.updateComment(action.commentId, action.request).pipe(
          map((response: HttpResponse<void>) => {
            if (response.status === 204) {
              return new ModifyCommentSuccess();
            } else {
              return new ModifyCommentFailure('Failed to modify comment.');
            }
          }),
          catchError((error) => {
            console.error('Modify Comment Error:', error);
            return of(new ModifyCommentFailure(error));
          })
        );
      })
    )
  );

  modifyTransition$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorOnboardingActionTypes.ModifyTransition),
      switchMap((action: ModifyTransition) => {
        return this.distributorOnboardingService.updateTransition(action.transitionId, action.request).pipe(
          map((response: HttpResponse<void>) => {
            if (response.status === 204) {
              return new ModifyTransitionSuccess();
            } else {
              return new ModifyTransitionFailure('Failed to modify transition.');
            }
          }),
          catchError((error) => {
            console.error('Modify Transition Error:', error);
            return of(new ModifyTransitionFailure(error));
          })
        );
      })
    )
  );

  modifyTransitionStep$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorOnboardingActionTypes.ModifyTransitionStep),
      switchMap((action: ModifyTransitionStep) => {
        return this.distributorOnboardingService.updateTransitionStep(action.transitionStepId, action.request).pipe(
          map((response: HttpResponse<void>) => {
            if (response.status === 204) {
              return new ModifyTransitionStepSuccess();
            } else {
              return new ModifyTransitionStepFailure('Failed to modify transition step.');
            }
          }),
          catchError((error) => {
            console.error('Modify Transition Step Error:', error);
            return of(new ModifyTransitionStepFailure(error));
          })
        );
      })
    )
  );

  loadIntegrations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorOnboardingActionTypes.LoadIntegrations),
      switchMap((_) => {
        return this.distributorOnboardingService.getIntegrations().pipe(
          map((integrations) => {
            if (integrations) {
              return new LoadIntegrationsSuccess(integrations);
            } else {
              return new LoadIntegrationsFailure('No integrations found.');
            }
          }),
          catchError((error) => {
            console.error('Load Integrations Error:', error);
            return of(new LoadIntegrationsFailure(error));
          })
        );
      })
    )
  );

  loadIntegrationDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorOnboardingActionTypes.LoadIntegrationDetails),
      switchMap((action: LoadIntegrationDetails) => {
        return this.distributorOnboardingService.getIntegrationDetails(action.integrationId).pipe(
          map((integrationDetails) => {
            if (integrationDetails) {
              return new LoadIntegrationDetailsSuccess(integrationDetails);
            } else {
              return new LoadIntegrationDetailsFailure('No integration details found.');
            }
          }),
          catchError((error) => {
            console.error('Load Integration Details Error:', error);
            return of(new LoadIntegrationDetailsFailure(error));
          })
        );
      })
    )
  );

  loadActivities$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorOnboardingActionTypes.LoadActivities),
      switchMap((action: LoadActivities) => {
        return this.distributorOnboardingService.getActivities(action.integrationId).pipe(
          map((activities) => {
            if (activities) {
              return new LoadActivitiesSuccess(activities);
            } else {
              return new LoadActivitiesFailure('No activities found.');
            }
          }),
          catchError((error) => {
            console.error('Load Activities Error:', error);
            return of(new LoadActivitiesFailure(error));
          })
        );
      })
    )
  );

  generateIntegrationsReport$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorOnboardingActionTypes.GenerateIntegrationsReport),
      switchMap((action: GenerateIntegrationsReport) => {
        return this.distributorOnboardingService.generateIntegrationsReport(action.request).pipe(
          map((report) => {
            if (report) {
              return new GenerateIntegrationsReportSuccess(report);
            } else {
              return new GenerateIntegrationsReportFailure('No report found.');
            }
          }),
          catchError((error) => {
            console.error('Generate Integrations Report Error:', error);
            return of(new GenerateIntegrationsReportFailure(error));
          })
        );
      })
    )
  );
}
