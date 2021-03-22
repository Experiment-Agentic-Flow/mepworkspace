import { Injectable } from '@angular/core';
import { Effect } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';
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
  FilterSummaryPricingUpdateItems,
  FilterSummaryMissingPriceItems,
  FilterSummaryMissingLaborItems,
  SummaryFilterApplied,
} from './summary.actions';
import { SummaryService } from '../services/summary.service';
import { map, take, mergeMap, concatMap, switchMap } from 'rxjs/operators';
import { combineLatest, of } from 'rxjs';
import { TakeoffSummaryModel } from '../models/takeoff-summary.model';
import { TranslocoService } from '@ngneat/transloco';
import { LogsFacade } from '@hcworkspace/logger';
import { ToastService } from '@hcworkspace/utils-common';
import { DrawingsFacade } from '@hcworkspace/hcui/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { EstimateLineItemSummaryService } from '../services/estimate-line-item-summary.service';
import { SummaryFacade } from './summary.facade';
import { summaryQuery } from './summary.selectors';

@Injectable()
export class SummaryEffects {
  constructor(
    private dataPersistence: DataPersistence<SummaryPartialState>,
    private summaryService: SummaryService,
    private logsFacade: LogsFacade,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private lineItemSummaryService: EstimateLineItemSummaryService,
    private summaryFacade: SummaryFacade
  ) {}

  @Effect()
  loadSummary$ = this.dataPersistence.fetch(SummaryActionTypes.LoadSummary, {
    run: (action: LoadSummary, state: any) => {
      return combineLatest([this.estimatesFacade.selectedEstimate$, this.drawingsFacade.allDrawings$]).pipe(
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
  });

  @Effect()
  saveSummary$ = this.dataPersistence.optimisticUpdate(SummaryActionTypes.SaveSummary, {
    run: (_action, state: any) => this.saveSummary(state),
    undoAction: (_action, error) => {
      this.toastService.error(this.translocoService.translate('summary.saveSummary'));
      return of(new SummarySaveError(error));
    },
  });

  @Effect()
  saveSummaryAndRefresh$ = this.dataPersistence.optimisticUpdate(SummaryActionTypes.SaveAndRefreshPage, {
    run: (_action, state: any) => this.saveSummary(state),
    undoAction: (_action, error) => {
      this.toastService.error(this.translocoService.translate('summary.saveSummary'));
      return of(new SummarySaveError(error));
    },
  });

  @Effect()
  applyPricingUpdate$ = this.dataPersistence.fetch(SummaryActionTypes.ApplyPricingUpdate, {
    run: (action: ApplyPricingUpdate, state: SummaryPartialState) => {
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
  });

  @Effect()
  vendorQuoteRequest$ = this.dataPersistence.optimisticUpdate(SummaryActionTypes.RequestVendorQuote, {
    run: (action: RequestVendorQuote, state: any) => {
      return combineLatest([this.estimatesFacade.selectedEstimate$, this.drawingsFacade.allDrawings$]).pipe(
        take(1),
        concatMap(([selectedEstimate, drawings]) => {
          const drawingsList = drawings.filter((item) => item.estimateId.indexOf(state.estimates.selectedId) !== -1);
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
  });

  @Effect()
  loadSummaryNotifications$ = this.dataPersistence.fetch(SummaryActionTypes.LoadSummaryNotification, {
    run: (action: LoadSummaryNotification, state: any) => {
      return this.estimatesFacade.selectedEstimate$.pipe(
        take(1),
        switchMap((estimate) => {
          return this.lineItemSummaryService.getNotifications(estimate.id);
        }),
        mergeMap((data) => {
          const result: any[] = [new SummaryNotificationLoaded(data)];

          if (
            (summaryQuery.getAreMissingLaborItemsFiltered(state) && data.missingLaborCount === 0) ||
            (summaryQuery.getAreMissingPriceItemsFiltered(state) && data.missingNetPriceCount === 0)
          ) {
            result.push(new SummaryFilterApplied());
          }

          return result;
        })
      );
    },
    onError: (action: LoadSummaryNotification, error) => {
      return new SummaryNotificationError(error);
    },
  });

  @Effect()
  applyPricingUpdateforEstimateLineItems$ = this.dataPersistence.fetch(
    SummaryActionTypes.ApplyPricingUpdateforEstimateLineItems,
    {
      run: (action: ApplyPricingUpdateforEstimateLineItems, state: any) => {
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
                  new SummaryFilterApplied(),
                ])
              );
          })
        );
      },
      onError: (action: ApplyPricingUpdateforEstimateLineItems, error) => {
        return new ApplyPricingUpdateforEstimateLineItemsError(error);
      },
    }
  );

  @Effect()
  applySummaryPricingUpdateItemsFilter$ = this.dataPersistence.fetch(
    SummaryActionTypes.FilterSummaryPricingUpdateItems,
    {
      run: (action: FilterSummaryPricingUpdateItems, state: any) => {
        return new SummaryFilterApplied();
      },
    }
  );

  @Effect()
  applySummaryMissingPriceFilter$ = this.dataPersistence.fetch(SummaryActionTypes.FilterSummaryMissingPriceItems, {
    run: (action: FilterSummaryMissingPriceItems, state: any) => {
      return new SummaryFilterApplied();
    },
  });

  @Effect()
  applySummaryMissingLaborFilter$ = this.dataPersistence.fetch(SummaryActionTypes.FilterSummaryMissingLaborItems, {
    run: (action: FilterSummaryMissingLaborItems, state: any) => {
      return new SummaryFilterApplied();
    },
  });

  @Effect({ dispatch: false })
  summaryFilterApplied$ = this.dataPersistence.fetch(SummaryActionTypes.SummaryFilterApplied, {
    run: (action: SummaryFilterApplied, state: any) => {
      this.lineItemSummaryService.applySummaryItemsFilter();
    },
  });

  saveSummary(state: any) {
    return combineLatest([
      this.estimatesFacade.selectedEstimate$,
      this.drawingsFacade.allDrawings$,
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
