import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { SummaryPartialState } from './summary.reducer';
import { SummaryActionTypes, LoadSummary, SummaryLoaded, SummaryLoadError, SaveSummary, SummarySaveError, SummarySaved, ApplyPricingUpdateError, ApplyPricingUpdate, ApplyPricingUpdateSuccess, ApplyPricingUpdateWithPayload } from './summary.actions';
import { SummaryService } from '../services/summary.service';
import { map, mapTo, concatMap, take, mergeMap } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { ToastService } from '@hcworkspace/utils-common';
import { StateService } from '../application-services/state.service';
import { of } from 'rxjs';

@Injectable()
export class SummaryEffects {

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<SummaryPartialState>,
    private summaryService: SummaryService,
    private logsFacade: LogsFacade,
    private stateService: StateService,
    private toastService: ToastService,
  ) { }
  @Effect()
  loadSummary$ = this.dataPersistence.fetch(SummaryActionTypes.LoadSummary, {
    run: (action: LoadSummary, state: SummaryPartialState) => {
      return this.stateService.selectedEstimateId$.pipe(
        take(1),
        concatMap(estimateId => this.summaryService.getSummary(estimateId)),
        map(data => new SummaryLoaded(data))
      );
    },

    onError: (action: LoadSummary, error) => {
      this.logsFacade.saveLog('Error loading priced items', 'error');
      return new SummaryLoadError(error);
    }
  });

  @Effect()
  saveSummary$ = this.dataPersistence.optimisticUpdate(SummaryActionTypes.SaveSummary, {
    run: (action: SaveSummary, state: any) => {
      //devnote: ation dispatched on logout from summary page
      //thus authenticated check to avoid toast
      if (state.auth.authenticated) {
        return this.summaryService.putSummary(action.payload).pipe(
          mapTo(new SummarySaved())
        );
      }
    },
    undoAction: (action: SaveSummary, error) => {
      this.toastService.error('Unable to save summary information');
      return of(new SummarySaveError(error));
    }
  });

  @Effect()
  applyPricingUpdate$ = this.dataPersistence.fetch(SummaryActionTypes.ApplyPricingUpdate, {
    run: (action: ApplyPricingUpdate, state: SummaryPartialState) => {
      return this.stateService.selectedEstimateId$.pipe(
        take(1),
        concatMap((estimateId) => this.summaryService.applyPricingUpdate(estimateId).pipe(mapTo(estimateId))),
        mergeMap((estimateId) => [new ApplyPricingUpdateSuccess(estimateId), new LoadSummary()])
      );
    },
    onError: (action: ApplyPricingUpdate, error) => {
      this.logsFacade.saveLog('Error applying price updates', 'error');
      return new ApplyPricingUpdateError(error);
    }
  });

  @Effect()
  applyPricingUpdateWithPayload$ = this.dataPersistence.fetch(SummaryActionTypes.ApplyPricingUpdateWithPayload, {
    run: (action: ApplyPricingUpdateWithPayload) => {
      return this.stateService.selectedEstimateId$.pipe(
        take(1),
        concatMap((estimateId) => {
          return this.summaryService.applyPricingUpdatesForLuckinsItems(estimateId, action.payload).pipe(mapTo(estimateId))
        }),
        mergeMap((estimateId) => [new ApplyPricingUpdateSuccess(estimateId), new LoadSummary()])
      );
    },
    onError: (action: ApplyPricingUpdateWithPayload, error) => {
      this.logsFacade.saveLog('Error applying price updates with payload', 'error');
      return new ApplyPricingUpdateError(error);
    }
  });
}
