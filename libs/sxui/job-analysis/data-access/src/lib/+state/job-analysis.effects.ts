import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { catchError, map, switchMap, withLatestFrom } from "rxjs/operators";
import { of } from "rxjs";
import { JobsService } from "../services/jobs.service";
import * as JobAnalysisActions from "./job-analysis.actions";
import { JobAnalysisFacade } from "@hcworkspace/sxui/job-analysis/data-access";

@Injectable()
export class JobAnalysisEffects {


  getJobsByPriceRequestId$ = createEffect(() =>
      this.actions$.pipe(
          ofType(JobAnalysisActions.loadJobsByPriceRequestId),
          withLatestFrom(this.jobAnalysisFacade.getSelectedPriceRequestId$),
          switchMap(([action, priceRequestId]) => {
            return this.jobsService.getJobsByPriceRequestId(priceRequestId, action.skip).pipe(
                map(jobs => JobAnalysisActions.loadJobsByPriceRequestIdSuccess({ jobs })),
                catchError(error => {
                    return of(JobAnalysisActions.loadJobsByPriceRequestIdFailure({ errorMessage: error?.error || error?.message }));
                })
            );
          })
      )
  );

  constructor(private actions$: Actions,
              private jobsService: JobsService,
              private jobAnalysisFacade: JobAnalysisFacade) {}
}
