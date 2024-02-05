import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { catchError, map, switchMap } from "rxjs/operators";
import { of } from "rxjs";
import { JobsService } from "../services/jobs.service";
import * as JobAnalysisActions from "./job-analysis.actions";

@Injectable()
export class JobAnalysisEffects {


  getJobsByPriceRequestId$ = createEffect(() =>
      this.actions$.pipe(
          ofType(JobAnalysisActions.loadJobsByPriceRequestId),
          switchMap((action) => {
            return this.jobsService.getJobsByPriceRequestId(action.priceRequestId, action.skip).pipe(
                map(jobs => JobAnalysisActions.loadJobsByPriceRequestIdSuccess({ jobs })),
                catchError(error => {
                    return of(JobAnalysisActions.loadJobsByPriceRequestIdFailure({ errorMessage: error?.error || error?.message }));
                })
            );
          })
      )
  );

  constructor(private actions$: Actions,
              private jobsService: JobsService) {}
}
