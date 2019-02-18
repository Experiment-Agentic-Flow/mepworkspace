import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { SummaryPartialState } from './summary.reducer';
import { SummaryActionTypes, LoadPipingItems, PipingItemsLoaded, PipingItemsLoadError } from './summary.actions';
import { SummaryService } from '../services/summary.service';
import { map, tap } from 'rxjs/operators';

@Injectable()
export class SummaryEffects {
  @Effect()
  loadPipingItems$ = this.dataPersistence.fetch(SummaryActionTypes.LoadPipingItems, {
    run: (action: LoadPipingItems, state: SummaryPartialState) => {
      console.log('load piping items');
        return this.summaryService
          .getPipingItems().pipe(
            tap(data =>  console.log('got piping items') ),
            map(data => new PipingItemsLoaded(data)));
    },

    onError: (action: LoadPipingItems, error) => {
      console.error('Error', error);
      return new PipingItemsLoadError(error);
    }
  });

  constructor(private actions$: Actions, private dataPersistence: DataPersistence<SummaryPartialState>, private summaryService: SummaryService) {}
}
