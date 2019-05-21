import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { SummaryPartialState } from './summary.reducer';
import { SummaryActionTypes, LoadSummary, SummaryLoaded, SummaryLoadError, SaveSummary, SummarySaveError, SummarySaved } from './summary.actions';
import { SummaryService } from '../services/summary.service';
import { map, tap, mapTo } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { SummaryConfig } from '../config/summary.config';
import { throwError, of } from 'rxjs';

@Injectable()
export class SummaryEffects {

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<SummaryPartialState>,
    private summaryService: SummaryService,
    private logsFacade: LogsFacade,
    private summaryConfig: SummaryConfig
  ) { }
  @Effect()
  loadSummary$ = this.dataPersistence.fetch(SummaryActionTypes.LoadSummary, {
    run: (action: LoadSummary, state: SummaryPartialState) => {
        return this.summaryService
          .getSummary(this.summaryConfig.getSelectedEstimateId(state)).pipe(
            map(data => new SummaryLoaded(data)));
    },

    onError: (action: LoadSummary, error) => {
      this.logsFacade.saveLog('Error loading priced items', 'error');
      return new SummaryLoadError(error);
    }
  });

  @Effect()
  saveSummary$ = this.dataPersistence.optimisticUpdate(SummaryActionTypes.SaveSummary, {
    run: (action: SaveSummary, state: SummaryPartialState) => {
      return this.summaryService.putSummary(action.payload).pipe(
        mapTo(new SummarySaved())
      );
    },
    undoAction: (action: SaveSummary, error) => {
      return of(new SummarySaveError(error));
    }
  });
}
