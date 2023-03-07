import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch } from '@nrwl/angular';

import * as JobAnalysisActions from './job-analysis.actions';
import * as JobAnalysisFeature from './job-analysis.reducer';

@Injectable()
export class JobAnalysisEffects {
  init$ = createEffect(() =>
    this.actions$.pipe(
      ofType(JobAnalysisActions.initJobAnalysis),
      fetch({
        run: (action) => {
          // Your custom service 'load' logic goes here. For now just return a success action...
          return JobAnalysisActions.loadJobAnalysisSuccess({ jobAnalysis: [] });
        },
        onError: (action, error) => {
          console.error('Error', error);
          return JobAnalysisActions.loadJobAnalysisFailure({ error });
        },
      })
    )
  );

  constructor(private readonly actions$: Actions) {}
}
