import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { catchError, map, of, switchMap } from "rxjs";
import { AdminAssistService } from "../../services/admin-assist.service";
import { AdminAssistActionTypes, LoadDistributorsSummaryFailure, LoadDistributorsSummarySuccess } from "./admin-assist.actions";

@Injectable()
export class AdminAssistEffects {
  constructor(
    private actions$: Actions,
    private adminAssistService: AdminAssistService
  ) {}

  loadDistributorsSummary$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdminAssistActionTypes.LoadDistributorsSummary),
      switchMap((_) => {
        return this.adminAssistService.getDistributorsSummary().pipe(
          map((distributorsSummary) => {
            if(distributorsSummary) {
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