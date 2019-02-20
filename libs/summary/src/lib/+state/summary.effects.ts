import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { SummaryPartialState } from './summary.reducer';
import { SummaryActionTypes, LoadPipingItems, PipingItemsLoaded, PipingItemsLoadError } from './summary.actions';
import { SummaryService } from '../services/summary.service';
import { map, tap } from 'rxjs/operators';
import { ToastService } from '@hcworkspace/toast';

@Injectable()
export class SummaryEffects {

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<SummaryPartialState>,
    private summaryService: SummaryService,
    private toastService: ToastService
  ) { }
  @Effect()
  loadPipingItems$ = this.dataPersistence.fetch(SummaryActionTypes.LoadPipingItems, {
    run: (action: LoadPipingItems, state: SummaryPartialState) => {
        return this.summaryService
          .getPipingItems().pipe(
            map(data => new PipingItemsLoaded(data)));
    },

    onError: (action: LoadPipingItems, error) => {
      this.toastService.error('Error loading piping items');
      return new PipingItemsLoadError(error);
    }
  });

  
}
