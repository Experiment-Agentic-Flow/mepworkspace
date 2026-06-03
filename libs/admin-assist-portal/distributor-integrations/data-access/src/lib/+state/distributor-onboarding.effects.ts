import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { DistributorOnboardingService } from '../services/distributor-onboarding.service';
import { DistributorOnboardingActionTypes, LoadIntegrationsFailure, LoadIntegrationsSuccess } from './distributor-onboarding.actions';
import { catchError, map, of, switchMap } from 'rxjs';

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
}