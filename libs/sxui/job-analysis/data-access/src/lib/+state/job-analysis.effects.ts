import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { catchError, map, switchMap } from "rxjs/operators";
import { of } from "rxjs";
import { JobsService } from "../services/jobs.service";
import * as JobAnalysisActions from "./job-analysis.actions";

@Injectable()
export class JobAnalysisEffects {


  $getJobsByPriceRequestId$ = createEffect(() =>
      this.actions$.pipe(
          ofType(JobAnalysisActions.getJobsByPriceRequestId),
          switchMap((action) => {
            return this.jobsService.getJobsByPriceRequestId(action.priceRequestId).pipe(
                map(jobsByPriceRequestId => JobAnalysisActions.getJobsByPriceRequestIdSuccess({ jobsByPriceRequestId })),
                catchError(error => {
                  return of(JobAnalysisActions.getJobsByPriceRequestIdFailure({ errorMessage: error }));
                })
            );
          })
      )
  );

  constructor(private actions$: Actions,
              private jobsService: JobsService,) {}
}
