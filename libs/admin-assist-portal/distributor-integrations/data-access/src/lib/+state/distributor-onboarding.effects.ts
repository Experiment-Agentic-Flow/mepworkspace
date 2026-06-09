import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { DistributorOnboardingService } from '../services/distributor-onboarding.service';
import { 
  AddComment,
  AddCommentFailure,
  AddCommentSuccess,
  DistributorOnboardingActionTypes, 
  GenerateIntegrationsReport, 
  GenerateIntegrationsReportFailure, 
  GenerateIntegrationsReportSuccess, 
  LoadIntegrationDetails, 
  LoadIntegrationDetailsFailure, 
  LoadIntegrationDetailsSuccess, 
  LoadIntegrationsFailure, 
  LoadIntegrationsSuccess 
} from './distributor-onboarding.actions';
import { catchError, map, of, switchMap } from 'rxjs';
import { CommentCreated } from '../models/responses/comment-created.model';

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
            if(commentCreated) {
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
  ));

  loadIntegrations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorOnboardingActionTypes.LoadIntegrations),
      switchMap((_) => {
        return this.distributorOnboardingService.getIntegrations().pipe(
          map((integrations) => {
            if(integrations) {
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
            if(integrationDetails) {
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

  generateIntegrationsReport$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorOnboardingActionTypes.GenerateIntegrationsReport),
      switchMap((action: GenerateIntegrationsReport) => {
        return this.distributorOnboardingService.generateIntegrationsReport(action.request).pipe(
          map((report) => {
            if(report) {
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