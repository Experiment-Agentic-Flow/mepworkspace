import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, mapTo, switchMap } from 'rxjs/operators';
import { CopyJobOrchestratorService } from '../services/copy-job-orchestrator.service';
import * as LivecountJobsActions from './jobs.actions';


@Injectable()
export class LivecountJobsEffects {
  constructor(
    private actions$: Actions,
    private copyJobOrchestratorService: CopyJobOrchestratorService

  
  ) {}

  copyJob$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LivecountJobsActions.copyJob),
      switchMap((action) => {
        return this.copyJobOrchestratorService.copyJob(action.payload).pipe(
          map((result) => {
            return LivecountJobsActions.copyJobSuccess({payload: result});
          }),
          catchError((error) => {
            return of(LivecountJobsActions.copyJobFailure({error: error}));
          })
        );
      })
    )
  );

  
}
