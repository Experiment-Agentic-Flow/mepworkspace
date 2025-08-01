import { HttpErrorResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { ESTIMATES_FEATURE_KEY } from '@hcworkspace/hcui/estimates/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { fetch, pessimisticUpdate } from '@ngrx/router-store/data-persistence';
import { Store } from '@ngrx/store';
import { forkJoin, of, merge } from 'rxjs';
import { catchError, concatMap, filter, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { BreakdownsPayload, CloseoutQuote } from '../models';
import { CloseoutService } from '../services/closeout.service';
import * as CloseoutActions from './closeout.actions';
import { CloseoutFacade } from './closeout.facade';
import { CLOSEOUT_FEATURE_KEY, CloseoutPartialState, LaborSection } from './closeout.reducer';
import {
  createSignalRHub,
  startSignalRHub,
  signalrHubUnstarted,
  switchMapHubToAction,
  HubAction,
  stopSignalRHub,
  signalrConnected,
  signalrDisconnected,
  signalrError,
  findHub,
} from 'ngrx-signalr-core';
import { CLOSEOUT_HUB_HOST_URI_BASE } from '@hcworkspace/hcui/closeout/tokens';

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
  createSignalRHub,
  stopSignalRHub,
  signalrHubUnstarted,
  signalrConnected,
  signalrDisconnected,
  signalrError,
  findHub,
};

@Injectable()
export class CloseoutEffects {
  constructor(
    private actions$: Actions,
    private actionsHub$: Actions<HubAction>,
    private closeoutFacade: CloseoutFacade,
    private closeoutPartialStateStore$: Store<CloseoutPartialState>,
    private closeoutService: CloseoutService,
    @Inject(CLOSEOUT_HUB_HOST_URI_BASE) private closeoutHub
  ) {}
  // This handles the button text of Start or Review on the libs>closeout>labor>labor.component

  loadLabor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.LoadLabor),
      withLatestFrom(this.closeoutPartialStateStore$),
      fetch({
        run: (action: CloseoutActions.LoadLabor, state: any) => {
          const stateEstimate = { ...state[ESTIMATES_FEATURE_KEY] };
          return this.closeoutService.getLabor(stateEstimate.selectedEstimate.id).pipe(
            map((data) => {
              return new CloseoutActions.LaborLoaded(data);
            })
          );
        },
        onError: (action: CloseoutActions.LoadLabor, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'LoadLabor');
          return new CloseoutActions.LaborLoadError(error);
        },
      })
    )
  );

  loadTotalLabor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.LoadTotalLabor),
      withLatestFrom(this.closeoutPartialStateStore$),
      fetch({
        run: (action: CloseoutActions.LoadTotalLabor, state: any) => {
          const stateEstimate = { ...state[ESTIMATES_FEATURE_KEY] };
          return this.closeoutService.getTotalLabor(stateEstimate.selectedEstimate.id).pipe(
            map((data) => {
              return new CloseoutActions.TotalLaborLoaded(data);
            })
          );
        },
        onError: (action: CloseoutActions.LoadTotalLabor, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'LoadLabor');
          return new CloseoutActions.LaborLoadError(error);
        },
      })
    )
  );

  loadTotalLaborUsingLineItemData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.LoadTotalLaborUsingLineItemData),
      withLatestFrom(this.closeoutPartialStateStore$),
      fetch({
        run: (action: CloseoutActions.LoadTotalLaborUsingLineItemData, state: any) => {
          const stateEstimate = { ...state[ESTIMATES_FEATURE_KEY] };
          return this.closeoutService
            .getTotalLaborUsingLineItemData(stateEstimate.selectedEstimate.id, action.payload)
            .pipe(
              map((data) => {
                return new CloseoutActions.TotalLaborLoaded(data);
              })
            );
        },
        onError: (action: CloseoutActions.LoadTotalLaborUsingLineItemData, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'LoadLabor');
          return new CloseoutActions.LaborLoadError(error);
        },
      })
    )
  );

  saveLabor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.CreateLaborPayloadModel),
      withLatestFrom(this.closeoutPartialStateStore$),
      pessimisticUpdate({
        run: (action: CloseoutActions.CreateLaborPayloadModel, state: any) => {
          const stateEstimates = { ...state[ESTIMATES_FEATURE_KEY] };
          action.payload.estimateId = stateEstimates.selectedEstimate.id;
          return this.closeoutService
            .saveLabor(action.payload)
            .pipe(
              concatMap((data) => [
                new CloseoutActions.CreateLaborPayloadModelSaved(data),
                new CloseoutActions.LoadFinalPricing(),
              ])
            );
        },
        onError: (action: CloseoutActions.CreateLaborPayloadModel, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'CreateLaborPayloadModel');
          return new CloseoutActions.CreateEquipmentPayloadModelSaveError(error);
        },
      })
    )
  );

  startReview$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.StartLabor),
      withLatestFrom(this.closeoutPartialStateStore$),
      pessimisticUpdate({
        run: (action: CloseoutActions.StartLabor, state: any) => {
          const payload = { ...state[CLOSEOUT_FEATURE_KEY].labor };
          const stateEstimates = { ...state[ESTIMATES_FEATURE_KEY] };
          payload.estimateId = stateEstimates.selectedEstimate.id;
          switch (action.payload) {
            case LaborSection.Direct: {
              payload.directStarted = true;
              break;
            }
            case LaborSection.Breakdown: {
              payload.breakdownStarted = true;
              break;
            }
            case LaborSection.Indirect: {
              payload.indirectStarted = true;
              break;
            }
          }
          return this.closeoutService.saveLabor(payload).pipe(
            map(() => {
              return new CloseoutActions.LaborStarted(action.payload);
            })
          );
        },
        onError: (action: CloseoutActions.StartLabor, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'StartLabor');
          return new CloseoutActions.LaborStartedError(error);
        },
      })
    )
  );
  //END LABOR

  //BEGIN EQUIPMENT

  loadEquipment$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.LoadEquipment),
      withLatestFrom(this.closeoutPartialStateStore$),
      fetch({
        run: (action: CloseoutActions.LoadEquipment, state: any) => {
          return this.closeoutService.getEquipment(state.estimates.selectedEstimate.id).pipe(
            map((data) => {
              return new CloseoutActions.EquipmentLoaded(data);
            })
          );
        },
        onError: (action: CloseoutActions.LoadEquipment, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'LoadEquipment');
          return new CloseoutActions.EquipmentLoadError(error);
        },
      })
    )
  );

  saveEquipment$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.CreateEquipmentPayloadModel),
      withLatestFrom(this.closeoutPartialStateStore$),
      pessimisticUpdate({
        run: (action: CloseoutActions.CreateEquipmentPayloadModel, state: any) => {
          const stateEstimates = { ...state[ESTIMATES_FEATURE_KEY] };
          action.payload.estimateId = stateEstimates.selectedEstimate.id;
          return this.closeoutService
            .saveEquipment(action.payload)
            .pipe(
              concatMap((data) => [
                new CloseoutActions.CreateEquipmentPayloadModelSaved(data),
                new CloseoutActions.LoadFinalPricing(),
              ])
            );
        },
        onError: (action: CloseoutActions.CreateEquipmentPayloadModel, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'CreateEquipmentPayloadModel');
          return new CloseoutActions.CreateEquipmentPayloadModelSaveError(error);
        },
      })
    )
  );
  //BEGIN EQUIPMENT

  //BEGIN GENERAL EXPENSE
  loadGeneralExpenses$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.LoadGeneralExpense),
      withLatestFrom(this.closeoutPartialStateStore$),
      fetch({
        run: (action: CloseoutActions.LoadGeneralExpense, state: any) => {
          return this.closeoutService.getGeneralExpense(state.estimates.selectedEstimate.id).pipe(
            map((data) => {
              return new CloseoutActions.GeneralExpenseLoaded(data);
            })
          );
        },
        onError: (action: CloseoutActions.LoadGeneralExpense, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'LoadGeneralExpense');
          return new CloseoutActions.GeneralExpenseLoadError(error);
        },
      })
    )
  );

  saveGeneralExpense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.CreateGeneralExpensePayloadModel),
      withLatestFrom(this.closeoutPartialStateStore$),
      pessimisticUpdate({
        run: (action: CloseoutActions.CreateGeneralExpensePayloadModel, state: any) => {
          const stateEstimates = { ...state[ESTIMATES_FEATURE_KEY] };
          action.payload.estimateId = stateEstimates.selectedEstimate.id;
          return this.closeoutService
            .saveGeneralExpense(action.payload)
            .pipe(
              concatMap((data) => [
                new CloseoutActions.CreateGeneralExpensePayloadModelSaved(data),
                new CloseoutActions.LoadFinalPricing(),
              ])
            );
        },
        onError: (action: CloseoutActions.CreateGeneralExpensePayloadModel, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'CreateGeneralExpensePayloadModel');
          return new CloseoutActions.CreateGeneralExpensePayloadModelSaveError(error);
        },
      })
    )
  );
  //END GENERAL EXPENSE

  //BEGIN SUBCONTRACTORS
  loadSub$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.LoadSub),
      withLatestFrom(this.closeoutPartialStateStore$),
      fetch({
        run: (action: CloseoutActions.LoadSub, state: any) => {
          const stateEstimate = { ...state[ESTIMATES_FEATURE_KEY] };
          return this.closeoutService.getSub(stateEstimate.selectedEstimate.id).pipe(
            map((data) => {
              return new CloseoutActions.SubLoaded(data);
            })
          );
        },
        onError: (action: CloseoutActions.LoadSub, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'LoadSub');
          return new CloseoutActions.SubLoadError(error);
        },
      })
    )
  );

  saveSub$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.CreateSubPayloadModel),
      withLatestFrom(this.closeoutPartialStateStore$),
      pessimisticUpdate({
        run: (action: CloseoutActions.CreateSubPayloadModel, state: any) => {
          const stateEstimates = { ...state[ESTIMATES_FEATURE_KEY] };
          action.payload.estimateId = stateEstimates.selectedEstimate.id;
          return this.closeoutService
            .saveSub(action.payload)
            .pipe(
              concatMap((data) => [
                new CloseoutActions.CreateSubPayloadModelSaved(data),
                new CloseoutActions.LoadFinalPricing(),
              ])
            );
        },
        onError: (action: CloseoutActions.CreateSubPayloadModel, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'CreateSubPayloadModel');
          return new CloseoutActions.CreateSubPayloadModelSaveError(error);
        },
      })
    )
  );

  updateSub$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.UpdateSubPayloadModel),
      withLatestFrom(this.closeoutPartialStateStore$),
      pessimisticUpdate({
        run: (action: CloseoutActions.UpdateSubPayloadModel, state: CloseoutPartialState) => {
          const payload = { ...state[CLOSEOUT_FEATURE_KEY].sub };
          const idx = payload.groups.findIndex((x) => x.id === action.payload.id);
          if (idx !== -1) {
            payload.groups[idx] = action.payload;
          } else {
            payload.groups.push(action.payload);
          }
          return this.closeoutService
            .saveSub(payload)
            .pipe(
              concatMap((data) => [
                new CloseoutActions.CreateSubPayloadModelSaved(data),
                new CloseoutActions.LoadFinalPricing(),
              ])
            );
        },
        onError: (action: CloseoutActions.UpdateSubPayloadModel, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'UpdateSubPayloadModel');
          return new CloseoutActions.CreateSubPayloadModelSaveError(error);
        },
      })
    )
  );

  updateQuote$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.UpdateQuoteSubPayloadModel),
      withLatestFrom(this.closeoutPartialStateStore$),
      pessimisticUpdate({
        run: (action: CloseoutActions.UpdateQuoteSubPayloadModel, state: CloseoutPartialState) => {
          const payload = { ...state[CLOSEOUT_FEATURE_KEY].sub };
          for (let i = 0; i < payload.groups.length; i++) {
            const idx = payload.groups[i].subContractors.findIndex((x) => x.id === action.payload.id);
            if (idx !== -1) {
              payload.groups[i].subContractors[idx] = action.payload;
              break;
            }
          }
          return this.closeoutService
            .saveSub(payload)
            .pipe(
              concatMap((data) => [
                new CloseoutActions.CreateSubPayloadModelSaved(data),
                new CloseoutActions.LoadFinalPricing(),
              ])
            );
        },
        onError: (action: CloseoutActions.UpdateQuoteSubPayloadModel, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'UpdateQuoteSubPayloadModel');
          return new CloseoutActions.CreateSubPayloadModelSaveError(error);
        },
      })
    )
  );
  //END SUBCONTRACTORS

  //BEGIN FINAL PRICING
  loadFinalPricing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.LoadFinalPricing),
      withLatestFrom(this.closeoutPartialStateStore$),
      fetch({
        run: (action: CloseoutActions.LoadFinalPricing, state: any) => {
          return this.closeoutService.getFinalPricing(state.estimates.selectedEstimate.id).pipe(
            map((data) => {
              return new CloseoutActions.FinalPricingLoaded(data);
            })
          );
        },
        onError: (action: CloseoutActions.LoadFinalPricing, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'LoadFinalPricing');
          return new CloseoutActions.FinalPricingLoadError(error);
        },
      })
    )
  );

  loadFinalPricingUsingLineItemData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.loadFinalPricingUsingLineItem),
      switchMap((action) =>
        this.closeoutService.getFinalPricingUsingLineItemData(action.estimateId, action.lineItemPayload).pipe(
          map((data) => {
            return new CloseoutActions.FinalPricingLoaded(data);
          }),
          catchError((error) => {
            console.error('Error', error);
            this.apiErrorRaise(error, 'loadFinalPricingUsingLineItem');
            return of(new CloseoutActions.FinalPricingLoadError(error));
          })
        )
      )
    )
  );

  updateFinalPricing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.CreateFinalPricingPayloadModel),
      withLatestFrom(this.closeoutPartialStateStore$),
      pessimisticUpdate({
        run: (action: CloseoutActions.CreateFinalPricingPayloadModel, state: any) => {
          const payload = action.payload;
          payload.id = !payload.id ? state.closeout.finalPricing.id : payload.id;
          return this.closeoutService
            .saveFinalPricing(payload)
            .pipe(concatMap((data) => [new CloseoutActions.CreateFinalPricingPayloadModelSaved(data)]));
        },
        onError: (action: CloseoutActions.CreateFinalPricingPayloadModel, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'CreateFinalPricingPayloadModel');
          return new CloseoutActions.CreateFinalPricingPayloadModelSaveError(error);
        },
      })
    )
  );

  updateFinalPricingTotals$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.UpdateTotals),
      withLatestFrom(this.closeoutPartialStateStore$),
      pessimisticUpdate({
        run: (action: CloseoutActions.UpdateTotals, state: CloseoutPartialState) => {
          const payload = { ...state[CLOSEOUT_FEATURE_KEY].finalPricing };
          payload.footerTax = action.payload.footerTax;
          payload.footerOverhead = action.payload.footerOverhead;
          payload.footerMarkup = action.payload.footerMarkup;

          return this.closeoutService
            .updateFinalPricingTotals(payload)
            .pipe(concatMap((data) => [new CloseoutActions.FinalPricingTotalsUpdated(data)]));
        },
        onError: (action: CloseoutActions.UpdateTotals, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'CreateFinalPricingPayloadModel');
          return new CloseoutActions.CreateFinalPricingPayloadModelSaveError(error);
        },
      })
    )
  );

  updateMaterialFinalPricing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.UpdateMaterialPricingModel),
      withLatestFrom(this.closeoutPartialStateStore$),
      pessimisticUpdate({
        run: (action: CloseoutActions.UpdateMaterialPricingModel, state: CloseoutPartialState) => {
          const payload = { ...state[CLOSEOUT_FEATURE_KEY].finalPricing };
          payload.materialPricing = action.payload;

          return this.closeoutService.updateMaterialPricing(payload).pipe(
            map((data) => {
              return new CloseoutActions.MaterialPricingUpdated(data);
            })
          );
        },
        onError: (action: CloseoutActions.UpdateMaterialPricingModel, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'UpdateMaterialPricingModel');
          return new CloseoutActions.CreateFinalPricingPayloadModelSaveError(error);
        },
      })
    )
  );

  updateLaborFinalPricing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.UpdateLaborPricingModel),
      withLatestFrom(this.closeoutPartialStateStore$),
      pessimisticUpdate({
        run: (action: CloseoutActions.UpdateLaborPricingModel, state: CloseoutPartialState) => {
          const payload = { ...state[CLOSEOUT_FEATURE_KEY].finalPricing };
          payload.laborPricing = action.payload;

          return this.closeoutService.updateLaborPricing(payload).pipe(
            map((data) => {
              return new CloseoutActions.LaborPricingUpdated(data);
            })
          );
        },
        onError: (action: CloseoutActions.UpdateLaborPricingModel, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'UpdateLaborPricingModel');
          return new CloseoutActions.CreateFinalPricingPayloadModelSaveError(error);
        },
      })
    )
  );

  updateRentalEquipmentFinalPricing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.UpdateRentalEquipmentPricingModel),
      withLatestFrom(this.closeoutPartialStateStore$),
      pessimisticUpdate({
        run: (action: CloseoutActions.UpdateRentalEquipmentPricingModel, state: CloseoutPartialState) => {
          const payload = { ...state[CLOSEOUT_FEATURE_KEY].finalPricing };
          payload.rentalEquipmentPricing = action.payload;

          return this.closeoutService.adjustRentalEquipment(payload).pipe(
            map((data) => {
              return new CloseoutActions.RentalEquipmentUpdated(data);
            })
          );
        },
        onError: (action: CloseoutActions.UpdateRentalEquipmentPricingModel, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'UpdateRentalEquipmentPricingModel');
          return new CloseoutActions.CreateFinalPricingPayloadModelSaveError(error);
        },
      })
    )
  );

  updateGeneralExpenseFinalPricing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.UpdateGeneralExpensePricingModel),
      withLatestFrom(this.closeoutPartialStateStore$),
      pessimisticUpdate({
        run: (action: CloseoutActions.UpdateGeneralExpensePricingModel, state: CloseoutPartialState) => {
          const payload = { ...state[CLOSEOUT_FEATURE_KEY].finalPricing };
          payload.generalExpensePricing = action.payload;

          return this.closeoutService.adjustGeneralExpense(payload).pipe(
            map((data) => {
              return new CloseoutActions.GeneralExpenseUpdated(data);
            })
          );
        },
        onError: (action: CloseoutActions.UpdateGeneralExpensePricingModel, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'UpdateGeneralExpensePricingModel');
          return new CloseoutActions.CreateFinalPricingPayloadModelSaveError(error);
        },
      })
    )
  );

  updateSubContractorsFinalPricing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.UpdateSubContractorsPricingModel),
      withLatestFrom(this.closeoutPartialStateStore$),
      pessimisticUpdate({
        run: (action: CloseoutActions.UpdateSubContractorsPricingModel, state: CloseoutPartialState) => {
          const payload = { ...state[CLOSEOUT_FEATURE_KEY].finalPricing };
          payload.subContractorsPricing = action.payload;

          return this.closeoutService.adjustSubContractor(payload).pipe(
            map((data) => {
              return new CloseoutActions.SubContractorUpdated(data);
            })
          );
        },
        onError: (action: CloseoutActions.UpdateSubContractorsPricingModel, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'UpdateSubContractorsPricingModel');
          return new CloseoutActions.CreateFinalPricingPayloadModelSaveError(error);
        },
      })
    )
  );
  //END FINAL PRICING

  //QUOTES
  loadQuotes$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.loadQuotes),
      switchMap((action) => {
        return this.closeoutService.getQuotes(action.estimateId).pipe(
          map((quotes) => {
            const quoteData: CloseoutQuote[] = quotes.map(quote => ({
              id: quote.id,
              estimateId: quote.estimateId,
              description: quote.description,
              supplier: quote.supplier,
              supplierId: quote.supplierId,
              cost: quote.cost,
              costAdjPercent: quote.costAdjPercent,
              costAdjAmount: quote.costAdjAmount,
              netCost: quote.netCost,
              tax: quote.tax,
              overhead: quote.overhead,
              markup: quote.markup,
              total: quote.total
            }));
            return CloseoutActions.loadQuotesSuccess({ quotes: quoteData });
          }),
          catchError((error) => {
            return of(CloseoutActions.loadQuotesFailure(error));
          })
        );
      })
    )
  );

  quoteCreated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.quoteCreated),
      switchMap((action) =>
        this.closeoutService.createQuote(action.quote).pipe(
          map((quote) => {
            const quoteData: CloseoutQuote = {
              id: quote.id,
              estimateId: quote.estimateId,
              description: quote.description,
              supplier: quote.supplier,
              supplierId: quote.supplierId,
              cost: quote.cost,
              costAdjPercent: quote.costAdjPercent,
              costAdjAmount: quote.costAdjAmount,
              netCost: quote.netCost,
              tax: quote.tax,
              overhead: quote.overhead,
              markup: quote.markup,
              total: quote.total
            };
            return CloseoutActions.quoteCreatedSuccess({ quote: quoteData });
          }),
          catchError(() => {
            return of(CloseoutActions.quoteCreatedFailure({ quote: action.quote }));
          })
        )
      )
    )
  );
  //END OF QUOTES

  //BEGIN BREAKDOWN FACTORING
  loadBreakdownFactoring$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.LoadBreakdown),
      withLatestFrom(this.closeoutPartialStateStore$),
      fetch({
        run: (action: CloseoutActions.LoadBreakdown, state: any) => {
          return this.closeoutService.getBreakdown(state.estimates.selectedEstimate.id).pipe(
            map((data) => {
              return new CloseoutActions.BreakdownLoaded(data);
            })
          );
        },
        onError: (action: CloseoutActions.LoadBreakdown, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'LoadBreakdown');
          return new CloseoutActions.FinalPricingLoadError(error);
        },
      })
    )
  );

  updateBreakdowns$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.CreateBreakdownPayloadModel),
      withLatestFrom(this.closeoutPartialStateStore$),
      pessimisticUpdate({
        run: (action: CloseoutActions.CreateBreakdownPayloadModel, state: CloseoutPartialState) => {
          const payload = { ...state[CLOSEOUT_FEATURE_KEY].breakdown };
          payload.selectedBreakdown = action.payload.selectedBreakdown;
          return this.closeoutService
            .saveBreakdown(payload)
            .pipe(
              concatMap((data) => [
                new CloseoutActions.CreateBreakdownPayloadModelSaved(data),
                new CloseoutActions.LoadFinalPricing(),
              ])
            );
        },
        onError: (action: CloseoutActions.CreateBreakdownPayloadModel, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'CreateBreakdownPayloadModel');
          return new CloseoutActions.CreateBreakdownPayloadModelSaveError(error);
        },
      })
    )
  );

  updateGlobalFactorBreakdowns$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.UpdateGlobalFactorsModel),
      withLatestFrom(this.closeoutPartialStateStore$),
      pessimisticUpdate({
        run: (action: CloseoutActions.UpdateGlobalFactorsModel, state: CloseoutPartialState) => {
          const payload = { ...state[CLOSEOUT_FEATURE_KEY].breakdown };
          payload.globalFactors = action.payload;

          return this.closeoutService
            .saveBreakdown(payload)
            .pipe(
              concatMap((data) => [
                new CloseoutActions.CreateBreakdownPayloadModelSaved(data),
                new CloseoutActions.LoadFinalPricing(),
              ])
            );
        },
        onError: (action: CloseoutActions.UpdateGlobalFactorsModel, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'UpdateGlobalFactorsModel');
          return new CloseoutActions.CreateBreakdownPayloadModelSaveError(error);
        },
      })
    )
  );

  updateSystemBreakdowns$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.UpdateSystemsBreakdownsModel),
      withLatestFrom(this.closeoutPartialStateStore$),
      pessimisticUpdate({
        run: (action: CloseoutActions.UpdateSystemsBreakdownsModel, state: CloseoutPartialState) => {
          const payload = { ...state[CLOSEOUT_FEATURE_KEY].breakdown };
          payload.systemBreakdowns = action.payload;

          return this.closeoutService
            .saveBreakdown(payload)
            .pipe(
              concatMap((data) => [
                new CloseoutActions.CreateBreakdownPayloadModelSaved(data),
                new CloseoutActions.LoadFinalPricing(),
              ])
            );
        },
        onError: (action: CloseoutActions.UpdateSystemsBreakdownsModel, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'UpdateSystemsBreakdownsModel');
          return new CloseoutActions.CreateBreakdownPayloadModelSaveError(error);
        },
      })
    )
  );

  updateDrawingBreakdowns$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.UpdateDrawingsBreakdownsModel),
      withLatestFrom(this.closeoutPartialStateStore$),
      pessimisticUpdate({
        run: (action: CloseoutActions.UpdateDrawingsBreakdownsModel, state: CloseoutPartialState) => {
          const payload = { ...state[CLOSEOUT_FEATURE_KEY].breakdown };
          payload.drawingBreakdowns = action.payload;

          return this.closeoutService
            .saveBreakdown(payload)
            .pipe(
              concatMap((data) => [
                new CloseoutActions.CreateBreakdownPayloadModelSaved(data),
                new CloseoutActions.LoadFinalPricing(),
              ])
            );
        },
        onError: (action: CloseoutActions.UpdateDrawingsBreakdownsModel, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'UpdateDrawingsBreakdownsModel');
          return new CloseoutActions.CreateBreakdownPayloadModelSaveError(error);
        },
      })
    )
  );

  //END BREAKDOWN FACTORING

  //START CLOSEOUT USING LINE ITEM DATA

  loadTotalLaborAndTotalPriceFromLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.loadTotalLaborAndTotalPriceFromLineItem),
      switchMap((action) => {
        return forkJoin([
          this.closeoutService.getTotalPriceFromLineItem(action.selectedEstimateId),
          this.closeoutService.getTotalLaborFromLineItem(action.selectedEstimateId),
        ]).pipe(
          map(([totalPrice, totalLabor]) => {
            return CloseoutActions.loadTotalLaborAndTotalPriceFromLineItemSuccess({ totalLabor, totalPrice });
          }),
          catchError((error) => {
            return of(CloseoutActions.loadTotalLaborAndTotalPriceFromLineItemFailure({ error }));
          })
        );
      })
    )
  );

  loadLaborDetailFromLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.CloseoutActionTypes.LoadLaborDetailFromLineItem),
      withLatestFrom(this.closeoutPartialStateStore$),
      fetch({
        run: (action: CloseoutActions.LoadLaborDetailFromLineItem, state: any) => {
          return this.closeoutService.getLaborDetailFromLineItem(action.selectedEstimateId).pipe(
            map((data) => {
              return new CloseoutActions.LoadLaborDetailFromLineItemSuccess({
                drawingBreakdowns: data.item1,
                wbsBreakdowns: data.item2,
              });
            })
          );
        },
        onError: (action: CloseoutActions.LoadLaborDetailFromLineItem, error) => {
          console.error('Error', error);
          this.apiErrorRaise(error, 'LoadLaborDetailFromLineItem');
          return new CloseoutActions.LoadLineItemError(error);
        },
      })
    )
  );

  loadBreakdownFactoringUsingLineItemData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.loadBreakdownUsingLineItem),
      switchMap((action) => {
        return this.closeoutService.getBreakdownUsingLineItemData(action.estimateId, action.data).pipe(
          map((data) => {
            return CloseoutActions.loadBreakdownUsingLineItemSuccess({ data });
          }),
          catchError((error) => {
            console.error('Error', error);
            this.apiErrorRaise(error, 'loadBreakdownUsingLineItem');
            return of(CloseoutActions.loadFinalPricingUsingLineItemFailure({ error }));
          })
        );
      })
    )
  );

  createBreakdownsUsingLineItemData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.createBreakdownPayloadModelUsingLineItem),
      withLatestFrom(this.closeoutFacade.breakdown$),
      switchMap(([action, breakdown]) => {
        const newBreakdown = { ...breakdown };
        newBreakdown.selectedBreakdown = action.data.selectedBreakdown;
        return this.closeoutService.saveBreakdownUsingLineItemData(newBreakdown).pipe(
          concatMap((data) => [
            CloseoutActions.createBreakdownPayloadModelUsingLineItemSuccess({ data }),
            CloseoutActions.createLineItemPayload({ estimateId: action.estimateId }),
          ]),
          catchError((error) => {
            console.error('Error', error);
            this.apiErrorRaise(error, 'createBreakdownPayloadModelUsingLineItem');
            return of(CloseoutActions.createBreakdownPayloadModelUsingLineItemFailure({ error }));
          })
        );
      })
    )
  );

  updateGlobalFactorBreakdownsUsingLineItemData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.updateGlobalFactorsModelUsingLineItem),
      withLatestFrom(this.closeoutFacade.breakdown$),
      switchMap(([action, breakdown]) => {
        const newBreakdown = { ...breakdown };
        newBreakdown.globalFactors = action.data;
        return this.closeoutService.saveBreakdownUsingLineItemData(newBreakdown).pipe(
          concatMap((data) => [
            CloseoutActions.createBreakdownPayloadModelUsingLineItemSuccess({ data }),
            CloseoutActions.createLineItemPayload({ estimateId: action.estimateId }),
          ]),
          catchError((error) => {
            console.error('Error', error);
            this.apiErrorRaise(error, 'updateGlobalFactorsModelUsingLineItem');
            return of(CloseoutActions.createBreakdownPayloadModelUsingLineItemFailure({ error }));
          })
        );
      })
    )
  );

  updateDrawingBreakdownsUsingLineItemData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.updateDrawingsBreakdownsModelUsingLineItem),
      withLatestFrom(this.closeoutFacade.breakdown$),
      switchMap(([action, breakdown]) => {
        const newBreakdown = { ...breakdown };
        newBreakdown.drawingBreakdowns = action.data;
        return this.closeoutService.saveBreakdownUsingLineItemData(newBreakdown).pipe(
          concatMap((data) => [
            CloseoutActions.createBreakdownPayloadModelUsingLineItemSuccess({ data }),
            CloseoutActions.createLineItemPayload({ estimateId: action.estimateId }),
          ]),
          catchError((error) => {
            console.error('Error', error);
            this.apiErrorRaise(error, 'updateDrawingsBreakdownsModelUsingLineItem');
            return of(CloseoutActions.createBreakdownPayloadModelUsingLineItemFailure({ error }));
          })
        );
      })
    )
  );

  updateWbsBreakdownsUsingLineItemData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.updateWbsBreakdownsModelUsingLineItem),
      withLatestFrom(this.closeoutFacade.breakdown$),
      switchMap(([action, breakdown]) => {
        const newBreakdown = { ...breakdown };
        newBreakdown.wbsBreakdowns = action.data;
        return this.closeoutService.saveBreakdownUsingLineItemData(newBreakdown).pipe(
          concatMap((data) => [
            CloseoutActions.createBreakdownPayloadModelUsingLineItemSuccess({ data }),
            CloseoutActions.createLineItemPayload({ estimateId: action.estimateId }),
          ]),
          catchError((error) => {
            this.apiErrorRaise(error, 'updateWbsBreakdownsModelUsingLineItem');
            return of(CloseoutActions.createBreakdownPayloadModelUsingLineItemFailure({ error }));
          })
        );
      })
    )
  );

  saveEquipmentUsingLineItemData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.createEquipmentPayloadModelUsingLineItem),
      switchMap((action) => {
        action.data.estimateId = action.estimateId;
        return this.closeoutService.saveEquipment(action.data).pipe(
          concatMap((data) => [
            CloseoutActions.createEquipmentPayloadModelUsingLineItemSuccess({ data }),
            CloseoutActions.createLineItemPayload({ estimateId: action.estimateId }),
          ]),
          catchError((error) => {
            console.error('Error', error);
            this.apiErrorRaise(error, 'createEquipmentPayloadModelUsingLineItemData');
            return of(CloseoutActions.createEquipmentPayloadModelUsingLineItemFailure({ error }));
          })
        );
      })
    )
  );

  saveGeneralExpenseUsingLineItemData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.createGeneralExpensePayloadModelUsingLineItem),
      switchMap((action) => {
        action.data.estimateId = action.estimateId;
        return this.closeoutService.saveGeneralExpense(action.data).pipe(
          concatMap((data) => [
            CloseoutActions.createGeneralExpensePayloadModelUsingLineItemSuccess({ data }),
            CloseoutActions.createLineItemPayload({ estimateId: action.estimateId }),
          ]),
          catchError((error) => {
            console.error('Error', error);
            this.apiErrorRaise(error, 'createGeneralExpensePayloadModelUsingLineItem');
            return of(CloseoutActions.createGeneralExpensePayloadModelUsingLineItemFailure({ error }));
          })
        );
      })
    )
  );

  saveSubUsingLineItemData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.saveSubPayloadModelUsingLineItem),
      switchMap((action) => {
        return this.closeoutService.saveSub(action.data).pipe(
          concatMap((data) => [
            CloseoutActions.createSubPayloadModelUsingLineItemSuccess({ data }),
            CloseoutActions.createLineItemPayload({ estimateId: action.data.estimateId }),
          ]),
          catchError((error) => {
            console.error('Error', error);
            this.apiErrorRaise(error, 'saveSubPayloadModelUsingLineItem');
            return of(CloseoutActions.createSubPayloadModelUsingLineItemFailure({ error }));
          })
        );
      })
    )
  );

  updateSubUsingLineItemData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.updateSubPayloadModelUsingLineItem),
      withLatestFrom(this.closeoutFacade.sub$),
      switchMap(([action, payload]) => {
        const idx = payload.groups.findIndex((x) => x.id === action.data.id);
        const newPayload = { ...payload };
        const newPayloadGroups = [...newPayload.groups];
        if (idx !== -1) {
          newPayloadGroups[idx] = action.data;
        } else {
          newPayloadGroups.push(action.data);
        }
        newPayload.groups = newPayloadGroups;
        return this.closeoutService.saveSub(newPayload).pipe(
          concatMap((data) => [
            CloseoutActions.createSubPayloadModelUsingLineItemSuccess({ data }),
            CloseoutActions.createLineItemPayload({ estimateId: action.estimateId }),
          ]),
          catchError((error) => {
            console.error('Error', error);
            this.apiErrorRaise(error, 'updateSubPayloadModelUsingLineItem');
            return of(CloseoutActions.createSubPayloadModelUsingLineItemFailure({ error }));
          })
        );
      })
    )
  );

  updateQuoteUsingLineItemData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.updateQuoteSubPayloadModelUsingLineItem),
      withLatestFrom(this.closeoutFacade.sub$),
      switchMap(([action, payload]) => {
        const newPayload = { ...payload };
        for (let i = 0; i < payload.groups.length; i++) {
          const idx = newPayload.groups[i].subContractors.findIndex((x) => x.id === action.data.id);
          if (idx !== -1) {
            const newGroups = [...newPayload.groups];
            const newGroup = { ...newGroups[i] };
            const newSubContractors = [...newGroup.subContractors];
            newSubContractors[idx] = action.data;
            newGroup.subContractors = newSubContractors;
            newGroups[i] = newGroup;
            newPayload.groups = newGroups;
            break;
          }
        }
        return this.closeoutService.saveSub(newPayload).pipe(
          concatMap((data) => [
            CloseoutActions.createSubPayloadModelUsingLineItemSuccess({ data }),
            CloseoutActions.createLineItemPayload({ estimateId: action.estimateId }),
          ]),
          catchError((error) => {
            console.error('Error', error);
            this.apiErrorRaise(error, 'updateQuoteSubPayloadModelUsingLineItem');
            return of(CloseoutActions.createSubPayloadModelUsingLineItemFailure({ error }));
          })
        );
      })
    )
  );

  saveLaborUsingLineItemData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.createLaborPayloadModelUsingLineItem),
      switchMap((action) => {
        action.data.estimateId = action.estimateId;
        return this.closeoutService.saveLaborUsingLineItemData(action.data).pipe(
          concatMap((data) => [
            CloseoutActions.createLaborPayloadModelUsingLineItemSuccess({ data }),
            CloseoutActions.createLineItemPayload({ estimateId: action.estimateId }),
          ]),
          catchError((error) => {
            console.error('Error', error);
            this.apiErrorRaise(error, 'createLaborPayloadModelUsingLineItem');
            return of(CloseoutActions.createLaborPayloadModelUsingLineItemFailure({ error }));
          })
        );
      })
    )
  );

  updateMaterialFinalPricingUsingLineItemData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.updateMaterialPricingModelUsingLineItem),
      withLatestFrom(this.closeoutFacade.finalPricing$),
      switchMap(([action, payload]) => {
        const newPayload = { ...payload };
        newPayload.materialPricing = action.data;
        return this.closeoutService.updateMaterialPricingUsingLineItemData(newPayload).pipe(
          map((data) => {
            return CloseoutActions.updateMaterialPricingModelUsingLineItemSuccess({ data });
          }),
          catchError((error) => {
            console.error('Error', error);
            this.apiErrorRaise(error, 'updateMaterialPricingModelUsingLineItem');
            return of(CloseoutActions.createFinalPricingPayloadModelUsingLineItemFailure({ error }));
          })
        );
      })
    )
  );

  updateLaborFinalPricingUsingLineItemData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.updateLaborPricingModelUsingLineItem),
      withLatestFrom(this.closeoutFacade.finalPricing$),
      switchMap(([action, payload]) => {
        const newPayload = { ...payload };
        newPayload.laborPricing = action.data;
        return this.closeoutService.updateLaborPricingUsingLineItemData(newPayload).pipe(
          map((data) => {
            return CloseoutActions.updateLaborPricingModelUsingLineItemSuccess({ data });
          }),
          catchError((error) => {
            console.error('Error', error);
            this.apiErrorRaise(error, 'updateLaborPricingModelUsingLineItem');
            return of(CloseoutActions.createFinalPricingPayloadModelUsingLineItemFailure({ error }));
          })
        );
      })
    )
  );

  updateRentalEquipmentFinalPricingUsingLineItemData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.updateRentalEquipmentPricingModelUsingLineItem),
      withLatestFrom(this.closeoutFacade.finalPricing$),
      switchMap(([action, payload]) => {
        const newPayload = { ...payload };
        newPayload.rentalEquipmentPricing = action.data;
        return this.closeoutService.adjustRentalEquipmentUsingLineItemData(newPayload).pipe(
          map((data) => {
            return CloseoutActions.updateRentalEquipmentPricingModelUsingLineItemSuccess({ data });
          }),
          catchError((error) => {
            console.error('Error', error);
            this.apiErrorRaise(error, 'updateRentalEquipmentPricingModelUsingLineItem');
            return of(CloseoutActions.createFinalPricingPayloadModelUsingLineItemFailure({ error }));
          })
        );
      })
    )
  );

  updateGeneralExpenseFinalPricingUsingLineItemData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.updateGeneralExpensePricingModelUsingLineItem),
      withLatestFrom(this.closeoutFacade.finalPricing$),
      switchMap(([action, payload]) => {
        const newPayload = { ...payload };
        newPayload.generalExpensePricing = action.data;
        return this.closeoutService.adjustGeneralExpenseUsingLineItemData(newPayload).pipe(
          map((data) => {
            return CloseoutActions.updateGeneralExpensePricingModelUsingLineItemSuccess({ data });
          }),
          catchError((error) => {
            console.error('Error', error);
            this.apiErrorRaise(error, 'updateGeneralExpensePricingModelUsingLineItem');
            return of(CloseoutActions.createFinalPricingPayloadModelUsingLineItemFailure({ error }));
          })
        );
      })
    )
  );

  updateSubContractorsFinalPricingUsingLineItemData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.updateSubContractorsPricingModelUsingLineItem),
      withLatestFrom(this.closeoutFacade.finalPricing$),
      switchMap(([action, payload]) => {
        const newPayload = { ...payload };
        newPayload.subContractorsPricing = action.data;
        return this.closeoutService.adjustSubContractorUsingLineItemData(newPayload).pipe(
          map((data) => {
            return CloseoutActions.updateSubContractorsPricingModelUsingLineItemSuccess({ data });
          }),
          catchError((error) => {
            console.error('Error', error);
            this.apiErrorRaise(error, 'updateSubContractorsPricingModelUsingLineItem');
            return of(CloseoutActions.createFinalPricingPayloadModelUsingLineItemFailure({ error }));
          })
        );
      })
    )
  );

  updateFinalPricingTotalsUsingLineItemData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.updateTotalsUsingLineItem),
      withLatestFrom(this.closeoutFacade.finalPricing$),
      switchMap(([action, payload]) => {
        const newPayload = { ...payload };
        newPayload.footerTax = action.data.footerTax;
        newPayload.footerOverhead = action.data.footerOverhead;
        newPayload.footerMarkup = action.data.footerMarkup;
        return this.closeoutService.updateFinalPricingTotalsUsingLineItemData(newPayload).pipe(
          concatMap((data) => [CloseoutActions.updateTotalsUsingLineItemSuccess({ data })]),
          catchError((error) => {
            console.error('Error', error);
            this.apiErrorRaise(error, 'updateTotalsUsingLineItem');
            return of(CloseoutActions.createFinalPricingPayloadModelUsingLineItemFailure({ error }));
          })
        );
      })
    )
  );

  startReviewUsingLineItemData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.startLaborUsingLineItem),
      withLatestFrom(this.closeoutFacade.labor$),
      switchMap(([action, payload]) => {
        const newPayload = { ...payload };
        newPayload.estimateId = action.estimateId;
        switch (action.data) {
          case LaborSection.Direct: {
            newPayload.directStarted = true;
            break;
          }
          case LaborSection.Breakdown: {
            newPayload.breakdownStarted = true;
            break;
          }
          case LaborSection.Indirect: {
            newPayload.indirectStarted = true;
            break;
          }
        }
        return this.closeoutService.saveLaborUsingLineItemData(newPayload).pipe(
          map(() => {
            return CloseoutActions.startLaborUsingLineItemSuccess({ data: action.data });
          }),
          catchError((error) => {
            console.error('Error', error);
            this.apiErrorRaise(error, 'StartLaborUsingLineItem');
            return of(CloseoutActions.startLaborUsingLineItemFailure({ error }));
          })
        );
      })
    )
  );

  createLineItemPayload$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.createLineItemPayload),
      withLatestFrom(this.closeoutFacade.lineItemTotalLaborAndTotalPrice$, this.closeoutFacade.lineItemBreakdowns$),
      switchMap(([action, lineItemTotalLaborAndTotalPrice, lineItemBreakdowns]) => {
        const lineItemTotalLabor = lineItemTotalLaborAndTotalPrice.totalLabor ?? 0;
        const lineItemTotalPrice = lineItemTotalLaborAndTotalPrice.totalPrice ?? 0;
        const lineItemDrawingBreakdowns = lineItemBreakdowns.drawingBreakdowns ?? [];
        const lineItemWbsBreakdowns = lineItemBreakdowns.wbsBreakdowns ?? [];

        const lineItemPayload: BreakdownsPayload = {
          drawingBreakdowns: lineItemDrawingBreakdowns,
          systemBreakdowns: [],
          totalLabor: lineItemTotalLabor,
          totalPrice: lineItemTotalPrice,
          wbsBreakdowns: lineItemWbsBreakdowns,
        };

        return of(CloseoutActions.loadFinalPricingUsingLineItem({ estimateId: action.estimateId, lineItemPayload }));
      })
    )
  );
  //END CLOSEOUT USING LINE ITEM DATA

  errorMessage = { customText: '', error: '' };

  private apiErrorRaise(error: any, action: string) {
    if (error instanceof HttpErrorResponse) {
      //Backend returns unsuccessful response codes such as 404, 500 etc.
      console.error('Backend returned status code: ', error.status);
      console.error('Response body:', error.message);
      this.errorMessage.customText = 'Backend returned error message in action: ' + action + '.';
      this.errorMessage.error = JSON.stringify(error.message);
    } else {
      //A client-side or network error occurred.
      console.error('A client-side or network error occurred: ', error.message);
      this.errorMessage.customText = 'A client-side or network error occurred in action: ' + action + '.';
      this.errorMessage.error = JSON.stringify(error.message);
    }
    this.closeoutFacade.raiseApiError(this.errorMessage);
  }

  createCloseoutQuotesHub$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.createQuotesSignalR),
      map((action) => {
        var estimateId = action.estimateId;
        var quotesHub = {
          url: `${this.closeoutHub.url}?estimateId=${estimateId}`,
          hubName: this.closeoutHub.hubName,
          automaticReconnect: true
        };
        return createSignalRHub(quotesHub);
      })
    )
  );

  updateQuoteCost$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CloseoutActions.updateQuoteCost),
      switchMap(({ quoteId, cost }) =>
        this.closeoutService.updateQuoteCost(quoteId, cost).pipe(
          map(() =>
            CloseoutActions.updateQuoteCostSent({ quoteId, cost })
          ),
          catchError((error) =>
            of(CloseoutActions.updateQuoteCostFailure({ quoteId, error }))
          )
        )
      )
    )
  );

  // --- SIGNALR HUB FOR QUOTE COST UPDATES ---
  listenToQuoteUpdates$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrHubUnstarted),
      filter((action) => action.hubName === this.closeoutHub.hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        // Listen for the QuoteCostUpdated event from the server
        const onQuoteCostUpdated$ = hub
          .on<{ quoteId: string; cost: number; netCost: number; quoteTotal: number }>('QuoteCostUpdated')
          .pipe(
            map((payload) =>
              CloseoutActions.updateQuoteCostSuccess({
                quoteId: payload.quoteId,
                cost: payload.cost,
                netCost: payload.netCost,
                quoteTotal: payload.quoteTotal,
              })
            )
          );

        // Listen for errors (optional, if server emits a QuoteCostUpdateError event)
        const onQuoteUpdateError$ = hub
          .on<{ quoteId: string; error: any }>('QuoteCostUpdateError')
          .pipe(
            map((payload) =>
              CloseoutActions.updateQuoteCostFailure({ quoteId: payload.quoteId, error: payload.error })
            )
          );

        return merge(
          onQuoteCostUpdated$,
          onQuoteUpdateError$,
          of(ngrxSignalr.startSignalRHub(hub))
        );
      })
    )
  );
}
