import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, concat, map, of, switchMap, withLatestFrom } from 'rxjs';
import { AdminAssistService } from '../../services/admin-assist.service';
import {
  AdminAssistActionTypes,
  LoadDistributorsSummaryFailure,
  LoadDistributorsSummarySuccess,
  ResetDistributorsSummaryCache,
} from './admin-assist.actions';
import { AdminAssistFacade } from './admin-assist.facade';

let isBrowserRefreshed: boolean = true;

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

        if (!isBrowserRefreshed &&
          distributorsSummaryCached?.lastCacheRefresh &&
          Date.now() - new Date(distributorsSummaryCached.lastCacheRefresh).getTime() < FIFTEEN_MIN
        ) {
          return of(new LoadDistributorsSummarySuccess(distributorsSummaryCached));
        }

        isBrowserRefreshed = false;

        return concat(
          of(new ResetDistributorsSummaryCache()), //clear existing data from state to display skeleton loader
          this.adminAssistService.getDistributorsSummary().pipe(
            map((distributorsSummary) => {
              if (distributorsSummary) {
                let response = { ...distributorsSummary, lastCacheRefresh: new Date() };
                return new LoadDistributorsSummarySuccess(response);
              } else {
                return new LoadDistributorsSummaryFailure('No distributor summaries found.');
              }
            }),
            catchError((error) => {
              console.error('Distributors Summary Load Error', error);
              return of(new LoadDistributorsSummaryFailure(error));
            })
          )
        );
      })
    )
  );
}