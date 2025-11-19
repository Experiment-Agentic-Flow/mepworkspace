import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap, withLatestFrom } from 'rxjs';
import { AdminAssistService } from '../../services/admin-assist.service';
import {
  AdminAssistActionTypes,
  LoadDistributorsSummaryFailure,
  LoadDistributorsSummarySuccess,
} from './admin-assist.actions';
import { AdminAssistFacade } from './admin-assist.facade';

@Injectable()
export class AdminAssistEffects {
  constructor(
    private actions$: Actions,
    private adminAssistFacade: AdminAssistFacade,
    private adminAssistService: AdminAssistService
  ) {}

  loadDistributorsSummary$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminAssistActionTypes.LoadDistributorsSummary),
      withLatestFrom(this.adminAssistFacade.distributorsSummary$),
      switchMap(([_, distributorsSummaryCached]) => {
        const FIFTEEN_MIN = 15 * 60 * 1000;

        if (
          distributorsSummaryCached?.cacheExpires &&
          Date.now() - new Date(distributorsSummaryCached.cacheExpires).getTime() < FIFTEEN_MIN
        ) {
          return of(new LoadDistributorsSummarySuccess(distributorsSummaryCached));
        }

        return this.adminAssistService.getDistributorsSummary().pipe(
          map((distributorsSummary) => {
            if (distributorsSummary) {
              return new LoadDistributorsSummarySuccess(distributorsSummary);
            } else {
              return new LoadDistributorsSummaryFailure('No distributor summaries found.');
            }
          }),
          catchError((error) => {
            console.error('Distributors Summary Load Error', error);
            return of(new LoadDistributorsSummaryFailure(error));
          })
        );
      })
    )
  );
}