import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { fetch, optimisticUpdate } from '@ngrx/router-store/data-persistence';
import { SummaryPartialState } from './summary.reducer';
import {
  SummaryActionTypes,
  LoadSummary,
  SummaryLoaded,
  SummaryLoadError,
  SummarySaveError,
  SummarySaved,
  ApplyPricingUpdateError,
  ApplyPricingUpdate,
  ApplyPricingUpdateSuccess,
  RequestVendorQuoteSent,
  RequestVendorQuote,
  RequestVendorQuoteError,
  SummaryNotificationLoaded,
  SummaryNotificationError,
  LoadSummaryNotification,
  ApplyPricingUpdateforEstimateLineItems,
  ApplyPricingUpdateforEstimateLineItemsSuccess,
  ApplyPricingUpdateforEstimateLineItemsError,
} from './summary.actions';
import { SummaryService } from '../services/summary.service';
import { map, take, mergeMap, concatMap, switchMap, withLatestFrom } from 'rxjs/operators';
import { combineLatest, of } from 'rxjs';
import { TakeoffSummaryModel } from '../models/takeoff-summary.model';
import { TranslocoService } from '@ngneat/transloco';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { EstimateLineItemSummaryService } from '../services/estimate-line-item-summary.service';
import { SummaryFacade } from './summary.facade';
import { StateService } from '../../../../application-services/state.service';

@Injectable()
export class SummaryEffects {
  constructor(
    private summaryPartialStateStore$: Store<SummaryPartialState>,
    private actions$: Actions,
    private summaryService: SummaryService,
    private logsFacade: LogsFacade,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private stateService: StateService,
    private estimatesFacade: HcuiEstimatesFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private lineItemSummaryService: EstimateLineItemSummaryService,
    private summaryFacade: SummaryFacade
  ) {}

  loadSummary$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SummaryActionTypes.LoadSummary),
      fetch({
        run: (action: LoadSummary) => {
          return combineLatest([this.estimatesFacade.selectedEstimate$, this.stateService.allDrawings$]).pipe(
            take(1),
            switchMap(([estimate, drawings]) => {
              return this.summaryService.getSummaryWithDrawings(drawings, estimate);
            }),
            map((data) => new SummaryLoaded(data))
          );
        },
        onError: (action: LoadSummary, error) => {
          return new SummaryLoadError(error);
        },
      })
    )
  );

  saveSummary$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SummaryActionTypes.SaveSummary),
      withLatestFrom(this.summaryPartialStateStore$),
      optimisticUpdate({
        run: (_action, state: any) => this.saveSummary(state),
        undoAction: (_action, error) => {
          this.toastService.error(this.translocoService.translate('summary.saveSummary'));
          return of(new SummarySaveError(error));
        },
      })
    )
  );

  saveSummaryAndRefresh$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SummaryActionTypes.SaveAndRefreshPage),
      withLatestFrom(this.summaryPartialStateStore$),
      optimisticUpdate({
        run: (_action, state: any) => this.saveSummary(state),
        undoAction: (_action, error) => {
          this.toastService.error(this.translocoService.translate('summary.saveSummary'));
          return of(new SummarySaveError(error));
        },
      })
    )
  );

  applyPricingUpdate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SummaryActionTypes.ApplyPricingUpdate),
      fetch({
        run: (action: ApplyPricingUpdate) => {
          return this.estimatesFacade.selectedEstimate$.pipe(
            take(1),
            switchMap((estimate) => {
              return this.summaryService
                .applyPricingUpdate(estimate.id)
                .pipe(mergeMap(() => [new ApplyPricingUpdateSuccess(estimate.id), new LoadSummary()]));
            })
          );
        },
        onError: (action: ApplyPricingUpdate, error) => {
          this.logsFacade.saveLog(this.translocoService.translate('summary.applyPricingUpdate'), 'error');
          return new ApplyPricingUpdateError(error);
        },
      })
    )
  );

  vendorQuoteRequest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SummaryActionTypes.RequestVendorQuote),
      withLatestFrom(this.summaryPartialStateStore$),
      optimisticUpdate({
        run: (action: RequestVendorQuote, state: any) => {
          return combineLatest([this.estimatesFacade.selectedEstimate$, this.stateService.allDrawings$]).pipe(
            take(1),
            concatMap(([selectedEstimate, drawings]) => {
              const drawingsList = drawings.filter(
                (item) => item.estimateId.indexOf(state.estimates.selectedId) !== -1
              );
              action.payload.id = state.estimates.selectedId;
              action.payload.estimateName = selectedEstimate.name;
              action.payload.tenantName = state.customer.customer.accountName;
              action.payload.estimateId = selectedEstimate.estimateid;
              action.payload.dueDate = selectedEstimate.dueDate;
              action.payload.estimate = selectedEstimate;
              action.payload.drawings = drawingsList;
              return this.summaryService.postVendorQuote(action.payload).pipe(
                map((data) => {
                  if (data) {
                    this.toastService.success(
                      this.translocoService.translate('summary.requestVendorQuote'),
                      'summary-toast-success'
                    );
                    return new RequestVendorQuoteSent(data);
                  } else {
                    console.log('RequestVendorQuote failed for estimate name: ' + action.payload.estimateName);
                  }
                })
              );
            })
          );
        },
        undoAction: (action: RequestVendorQuote, error) => {
          this.toastService.error(this.translocoService.translate('summary.unableRequestVendorQuote'));
          return of(new RequestVendorQuoteError(error));
        },
      })
    )
  );

  loadSummaryNotifications$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SummaryActionTypes.LoadSummaryNotification),
      fetch({
        run: (action: LoadSummaryNotification) => {
          return this.estimatesFacade.selectedEstimate$.pipe(
            take(1),
            switchMap((estimate) => {
              return this.lineItemSummaryService.getNotifications(estimate.id);
            }),
            map((data) => new SummaryNotificationLoaded(data))
          );
        },
        onError: (action: LoadSummaryNotification, error) => {
          return new SummaryNotificationError(error);
        },
      })
    )
  );

  applyPricingUpdateforEstimateLineItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SummaryActionTypes.ApplyPricingUpdateforEstimateLineItems),
      fetch({
        run: (action: ApplyPricingUpdateforEstimateLineItems) => {
          return combineLatest([
            this.estimatesFacade.selectedEstimateId$,
            this.summaryFacade.priceUpdateEstimateLineItems$,
          ]).pipe(
            take(1),
            switchMap(([estimateId, updates]) => {
              return this.lineItemSummaryService
                .applyEstimateLineItemsForPriceUpdate(estimateId, updates)
                .pipe(
                  mergeMap(() => [
                    new ApplyPricingUpdateforEstimateLineItemsSuccess(estimateId),
                    new LoadSummaryNotification(),
                  ])
                );
            })
          );
        },
        onError: (action: ApplyPricingUpdateforEstimateLineItems, error) => {
          return new ApplyPricingUpdateforEstimateLineItemsError(error);
        },
      })
    )
  );

  saveSummary(state: any) {
    return combineLatest([
      this.estimatesFacade.selectedEstimate$,
      this.stateService.allDrawings$,
      this.mepAuthenticateFacade.isAuthenticated$,
    ]).pipe(
      take(1),
      concatMap(([selectedEstimate, drawings, isAuthenticated]) => {
        const takeoffSummary: TakeoffSummaryModel = new TakeoffSummaryModel();
        takeoffSummary.id = state.summary.summary.id;
        takeoffSummary.pricedItems = state.summary.summary.pricedItems;
        const drawingsList = drawings.filter((item) => item.estimateId.indexOf(state.estimates.selectedId) !== -1);
        if (isAuthenticated) {
          return this.summaryService.putSummaryWithDrawings(takeoffSummary, drawingsList, selectedEstimate).pipe(
            take(1),
            map((data) => {
              if (data) {
                return new SummarySaved(data);
              } else {
                console.log('update summary failed for estimate id: ' + takeoffSummary.id);
              }
            })
          );
        }
      })
    );
  }
}
