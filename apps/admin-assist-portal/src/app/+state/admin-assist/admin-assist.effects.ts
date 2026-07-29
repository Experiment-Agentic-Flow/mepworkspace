import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, concat, EMPTY, expand, map, of, reduce, switchMap, withLatestFrom } from 'rxjs';
import { AdminAssistService } from '../../services/admin-assist.service';
import {
  AdminAssistActionTypes,
  LoadCompanyDetail,
  LoadCompanyDetailFailure,
  LoadCompanyDetailSuccess,
  LoadDistributorSummaryFailure,
  LoadDistributorSummarySuccess,
  ExtractReport,
  ExtractReportFailure,
  ExtractReportSuccess,
  ResetDistributorSummaryCache,
  SearchDistributorBranches,
  SearchDistributorBranchesFailure,
  SearchDistributorBranchesSuccess,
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

  loadDistributorSummary$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminAssistActionTypes.LoadDistributorSummary),
      withLatestFrom(this.adminAssistFacade.distributorSummary$),
      switchMap(([_, distributorSummaryCached]) => {
        const FIFTEEN_MIN = 15 * 60 * 1000;

        if (
          !isBrowserRefreshed &&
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
              console.error('Distributor Summary Load Error:', error);
              return of(new LoadDistributorSummaryFailure(error));
            })
          )
        );
      })
    )
  );

  extractReport$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminAssistActionTypes.ExtractReport),
      switchMap((action: ExtractReport) =>
        this.adminAssistService.extractReport(action.request).pipe(
          expand((result, index) => {
            if (result?.resultSets?.[0]?.rows?.length === action.request.pageSize) {
              return this.adminAssistService.extractReport({
                ...action.request,
                pageNumber: action.request.pageNumber + index + 1,
              });
            }
            return EMPTY;
          }),
          reduce((acc, current) => {
            return {
              ...current,
              resultSets: current.resultSets.map((set, i) => ({
                ...set,
                rows: [...(acc.resultSets[i]?.rows || []), ...set.rows],
              })),
            };
          }),
          map((fullReport) => new ExtractReportSuccess(fullReport)),
          catchError((err) => of(new ExtractReportFailure(err)))
        )
      )
    )
  );

  loadCompanyDetail$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminAssistActionTypes.LoadCompanyDetail),
      switchMap((action: LoadCompanyDetail) => {
        return this.adminAssistService.getCompanyDetail(action.companyId).pipe(
          map((companyDetail) => {
            if (companyDetail) {
              return new LoadCompanyDetailSuccess(companyDetail);
            } else {
              return new LoadCompanyDetailFailure('No company detail found.');
            }
          }),
          catchError((error) => {
            console.error('Load Company Detail Error:', error);
            return of(new LoadCompanyDetailFailure(error));
          })
        );
      })
    )
  );

  searchDistributorBranches$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminAssistActionTypes.SearchDistributorBranches),
      switchMap((action: SearchDistributorBranches) => {
        return this.adminAssistService.searchDistributorBranches(action.request).pipe(
          map((companySearchResults) => {
            if (companySearchResults) {
              return new SearchDistributorBranchesSuccess(companySearchResults);
            } else {
              return new SearchDistributorBranchesFailure('No search results found.');
            }
          }),
          catchError((error) => {
            console.error('Search Distributor Branches Error:', error);
            return of(new SearchDistributorBranchesFailure(error));
          })
        );
      })
    )
  );
}
