import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { DistributorOnboardingService } from '../services/distributor-onboarding.service';
import { 
  DistributorOnboardingActionTypes, 
  GenerateIntegrationsReportFailure, 
  GenerateIntegrationsReportSuccess, 
  LoadIntegrationsFailure, 
  LoadIntegrationsSuccess 
} from './distributor-onboarding.actions';
import { catchError, map, of, switchMap } from 'rxjs';
import { GenerateReport } from '../models/requests/generate-report.model';

@Injectable()
export class DistributorOnboardingEffects {
  constructor(
    private actions$: Actions,
    private distributorOnboardingService: DistributorOnboardingService
  ) {}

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
            console.error('Load Integrations Error', error);
            return of(new LoadIntegrationsFailure(error));
          })
        );
      })
    )
  );

  generateIntegrationsReport$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorOnboardingActionTypes.GenerateIntegrationsReport),
      switchMap((request: GenerateReport) => {
        return this.distributorOnboardingService.generateIntegrationsReport(request).pipe(
          map((report) => {
            if(report) {
              return new GenerateIntegrationsReportSuccess(report);
            } else {
              return new GenerateIntegrationsReportFailure('No report found.');
            }
          }),
          catchError((error) => {
            console.error('Generate Integrations Report Error', error);
            return of(new GenerateIntegrationsReportFailure(error));
          })
        );
      })
    )
  );
}