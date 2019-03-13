import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { map } from 'rxjs/operators';
import { SummariesPartialState } from './summaries.reducer';
import { LoadSummaries, SummariesLoaded, SummariesLoadError, SummariesActionTypes } from './summaries.actions';
import { SummaryService } from './services/summary.service';

@Injectable()
export class SummariesEffects {
  @Effect()
  loadSummaries$ = this.dataPersistence.fetch(SummariesActionTypes.LoadSummaries, {
    run: (action: LoadSummaries, state: SummariesPartialState) => {
      return this.summaryService.getAllSummaries().pipe(
        map ( data => {
          return new SummariesLoaded(data);
        })
      )
    },

    onError: (action: LoadSummaries, error) => {
      console.error('Error', error);
      return new SummariesLoadError(error);
    }
  });

  constructor(
    private actions$: Actions,
    private summaryService: SummaryService,
    private dataPersistence: DataPersistence<SummariesPartialState>) {}
}
