import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { SummaryPartialState } from './summary.reducer';
import { SummaryActionTypes, LoadPricedItems, PricedItemsLoaded, PricedItemsLoadError } from './summary.actions';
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
  loadPricedItems$ = this.dataPersistence.fetch(SummaryActionTypes.LoadPricedItems, {
    run: (action: LoadPricedItems, state: SummaryPartialState) => {
        return this.summaryService
          .getSummary('1').pipe(
            map(data => new PricedItemsLoaded(data.pricedItems)));
    },

    onError: (action: LoadPricedItems, error) => {
      this.toastService.error('Error loading priced items');
      return new PricedItemsLoadError(error);
    }
  });

  
}
