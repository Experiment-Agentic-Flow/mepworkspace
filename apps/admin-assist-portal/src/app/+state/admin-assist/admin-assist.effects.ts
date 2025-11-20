import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, concat, map, of, switchMap, withLatestFrom } from 'rxjs';
import { AdminAssistService } from '../../services/admin-assist.service';
import {
  AdminAssistActionTypes,
  LoadDistributorSummaryFailure,
  LoadDistributorSummarySuccess,
  ResetDistributorSummaryCache,
  SearchDistributorBranchesFailure,
  SearchDistributorBranchesSuccess,
} from './admin-assist.actions';
import { SearchDistributorBranches as SearchDistributorBranchesRequest } from "../../models/requests/search-distributor-branches.model";
import { AdminAssistFacade } from './admin-assist.facade';

let isBrowserRefreshed: boolean = true;

@Injectable()
export class AdminAssistEffects {
  constructor(
    private actions$: Actions,
    private adminAssistFacade: AdminAssistFacade,
    private adminAssistService: AdminAssistService
  ) {}

  loadDistributorSummary$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminAssistActionTypes.LoadDistributorSummary),
      withLatestFrom(this.adminAssistFacade.distributorSummary$),
      switchMap(([_, distributorSummaryCached]) => {
        const FIFTEEN_MIN = 15 * 60 * 1000;

        if (!isBrowserRefreshed &&
          distributorSummaryCached?.lastCacheRefresh &&
          Date.now() - new Date(distributorSummaryCached.lastCacheRefresh).getTime() < FIFTEEN_MIN
        ) {
          return of(new LoadDistributorSummarySuccess(distributorSummaryCached));
        }

        isBrowserRefreshed = false;

        return concat(
          of(new ResetDistributorSummaryCache()), //clear existing data from state to display skeleton loader
          this.adminAssistService.getDistributorSummary().pipe(
            map((distributorSummary) => {
              if (distributorSummary) {
                let response = { ...distributorSummary, lastCacheRefresh: new Date() };
                return new LoadDistributorSummarySuccess(response);
              } else {
                return new LoadDistributorSummaryFailure('No distributor summaries found.');
              }
            }),
            catchError((error) => {
              console.error('Distributor Summary Load Error', error);
              return of(new LoadDistributorSummaryFailure(error));
            })
          )
        );
      })
    )
  );

  searchDistributorBranches$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminAssistActionTypes.SearchDistributorBranches),
      map((action: SearchDistributorBranchesRequest) => action),
      switchMap((request) => {
        return this.adminAssistService.searchDistributorBranches(request).pipe(
          map((companySearchResults) => {
            if(companySearchResults) {
              return new SearchDistributorBranchesSuccess(companySearchResults);
            } else {
              return new SearchDistributorBranchesFailure('No search results found.');
            }
          }),
          catchError((error) => {
            console.error('Search Distributor Branches Error', error);
            return of(new SearchDistributorBranchesFailure(error));
          })
        );
      })
    )
  );
}