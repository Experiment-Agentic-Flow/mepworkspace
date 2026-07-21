import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { DistributorOnboardingService } from '../../services/distributor-onboarding.service';
import {
  CreateIntegration,
  CreateIntegrationFailure,
  CreateIntegrationSuccess,
  DistributorOnboardingActionTypes,
} from './distributor-onboarding.actions';
import { catchError, map, of, switchMap } from 'rxjs';

@Injectable()
export class DistributorOnboardingEffects {
  constructor(
    private actions$: Actions,
    private distributorOnboardingService: DistributorOnboardingService
  ) {}

  createIntegration$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributorOnboardingActionTypes.CreateIntegration),
      switchMap((action: CreateIntegration) => {
        return this.distributorOnboardingService.createIntegration(action.request).pipe(
          map((response) => {
            return new CreateIntegrationSuccess(response);
          }),
          catchError((error) => {
            console.error('Failed to create new Integration:', error);
            return of(new CreateIntegrationFailure(error));
          })
        );
      })
    )
  );
}
