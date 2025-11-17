import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { catchError, map, of, switchMap } from "rxjs";
import { AdminAssistService } from "../../services/admin-assist.service";
import { AdminAssistActionTypes, LoadDistributorSummaryFailure, LoadDistributorSummarySuccess, SearchDistributorBranches, SearchDistributorBranchesFailure, SearchDistributorBranchesSuccess } from "./admin-assist.actions";
import { SearchDistributorBranches as SearchDistributorBranchesRequest } from "../../models/requests/search-distributor-branches.model";

@Injectable()
export class AdminAssistEffects {
  constructor(
    private actions$: Actions,
    private adminAssistService: AdminAssistService
  ) {}

  loadDistributorSummary$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminAssistActionTypes.LoadDistributorSummary),
      switchMap((_) => {
        return this.adminAssistService.getDistributorSummary().pipe(
          map((distributorSummary) => {
            if(distributorSummary) {
              return new LoadDistributorSummarySuccess(distributorSummary);
            } else {
              return new LoadDistributorSummaryFailure('No distributor summaries found.');
            }
          }),
          catchError((error) => {
            console.error('Distributors Summary Load Error', error);
            return of(new LoadDistributorSummaryFailure(error));
          })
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
            console.error('Distributors Summary Load Error', error);
            return of(new SearchDistributorBranchesFailure(error));
          })
        );
      })
    )
  );
}