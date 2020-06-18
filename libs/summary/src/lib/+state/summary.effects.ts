import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { SummaryPartialState } from './summary.reducer';
import { SummaryActionTypes, LoadSummary, SummaryLoaded, SummaryLoadError, SummarySaveError, SummarySaved, ApplyPricingUpdateError, ApplyPricingUpdate, ApplyPricingUpdateSuccess, RequestVendorQuoteSent, RequestVendorQuote, RequestVendorQuoteError } from './summary.actions';
import { SummaryService } from '../services/summary.service';
import { map, mapTo, concatMap, take, mergeMap } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { ToastService } from '@hcworkspace/utils-common';
import { StateService } from '../application-services/state.service';
import { of } from 'rxjs';
import { TakeoffSummaryModel } from '../models/takeoff-summary.model';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class SummaryEffects {

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<SummaryPartialState>,
    private summaryService: SummaryService,
    private logsFacade: LogsFacade,
    private stateService: StateService,
    private toastService: ToastService,
    private translocoService: TranslocoService
  ) { }

  @Effect()
  loadSummary$ = this.dataPersistence.fetch(SummaryActionTypes.LoadSummary, {
    run: (action: LoadSummary, state: any) => {
      const selectedEstimate = state.estimates.estimateList.find(x => x.id === state.estimates.selectedId);
      const drawingsList = state.drawings.drawingsList.filter(item => item.estimateId.indexOf(state.estimates.selectedId) !== -1);
      return this.stateService.selectedEstimateId$.pipe(
        take(1),
        concatMap(estimateId => this.summaryService.getSummaryWithDrawings(drawingsList, selectedEstimate)),
        map(data => new SummaryLoaded(data))
      );
    },

    onError: (action: LoadSummary, error) => {
      this.logsFacade.saveLog(this.translocoService.translate('summary.loadSummary'), 'error');
      return new SummaryLoadError(error);
    }
  });

  @Effect()
  saveSummary$ = this.dataPersistence.optimisticUpdate(SummaryActionTypes.SaveSummary, {
    run: (_action, state: any) => this.saveSummary(state),
    undoAction: (_action, error) => {
      this.toastService.error(this.translocoService.translate('summary.saveSummary'));
      return of(new SummarySaveError(error));
    }
  });

  //unable to handle two effects with optimisticUpdate so setup a new effect for SaveAndRefreshPage action
  @Effect()
  saveSummaryAndRefresh$ = this.dataPersistence.optimisticUpdate(SummaryActionTypes.SaveAndRefreshPage, {
    run: (_action, state: any) => this.saveSummary(state),
    undoAction: (_action, error) => {
      this.toastService.error(this.translocoService.translate('summary.saveSummary'));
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
      this.logsFacade.saveLog(this.translocoService.translate('summary.applyPricingUpdate'), 'error');
      return new ApplyPricingUpdateError(error);
    }
  });

  @Effect()
  vendorQuoteRequest$ = this.dataPersistence.optimisticUpdate(SummaryActionTypes.RequestVendorQuote, {
    run: (action: RequestVendorQuote, state: any) => {
      const selectedEstimate = state.estimates.estimateList.find(x => x.id === state.estimates.selectedId);
      const drawingsList = state.drawings.drawingsList.filter(item => item.estimateId.indexOf(state.estimates.selectedId) !== -1);
      action.payload.id = state.estimates.selectedId;
      action.payload.estimateName = selectedEstimate.name;
      action.payload.tenantName = state.customer.customer.accountName;
      action.payload.estimateId = selectedEstimate.estimateid;
      action.payload.dueDate = selectedEstimate.dueDate;
      action.payload.estimate = selectedEstimate;
      action.payload.drawings = drawingsList;
      const region = selectedEstimate.region;
      return this.summaryService.postVendorQuote(action.payload, region).pipe(
        map(data => {
          if (data) {
            this.toastService.success(this.translocoService.translate('summary.requestVendorQuote'), "summary-toast-success");
            return new RequestVendorQuoteSent(data);
          }
          else {
            console.log("RequestVendorQuote failed for estimate name: " + action.payload.estimateName);
          }
        })
      );
    },
    undoAction: (action: RequestVendorQuote, error) => {
      this.toastService.error(this.translocoService.translate('summary.unableRequestVendorQuote'));
      return of(new RequestVendorQuoteError(error));
    }
  });

  //used by both saveSummary$ and saveSummaryAndRefresh$
  saveSummary(state: any) {
    //devnote: ation dispatched on logout from summary page
    //thus authenticated check to avoid toast
    const selectedEstimate = state.estimates.estimateList.find(x => x.id === state.estimates.selectedId);
    const takeoffSummary: TakeoffSummaryModel = new TakeoffSummaryModel();
    takeoffSummary.id = state.summary.summary.id;
    takeoffSummary.pricedItems = state.summary.summary.pricedItems;
    const drawingsList = state.drawings.drawingsList.filter(item => item.estimateId.indexOf(state.estimates.selectedId) !== -1);
    if (state.auth.authenticated) {
      return this.summaryService.putSummaryWithDrawings(takeoffSummary, drawingsList, selectedEstimate).pipe(
        take(1),
        map(data => {
          if (data) {
            return new SummarySaved(data);
          } else {
            console.log('update summary failed for estimate id: ' + takeoffSummary.id);
          }
        })
      );
    }
  }
}
