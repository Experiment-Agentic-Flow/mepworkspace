import { PriceAndLaborService } from './../services/price-and-labor.service';
import { concatMap, filter, withLatestFrom, switchMap } from 'rxjs/operators';
import { catchError, map } from 'rxjs/operators';
import { EstimateLineItemService } from '../services/estimate-line-item.service';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';

@Injectable()
export class EstimateTakeoffEffects {
  constructor(
    private actions$: Actions<EstimateTakeoffActions.EstimateTakeoffActionsUnion>,
    private estimateItemService: EstimateLineItemService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private priceAndLaborService: PriceAndLaborService
  ) {}

  createEstimateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.createEstimateLineItem),
      concatMap((action) =>
        this.estimateItemService.createEstimateLineItem(action.item).pipe(
          map((item) => {
            const itemDescription = item.itemDescription;
            this.toastService.success(
              this.translocoService.translate('estimateTakeoff.insertItem.successInsert', { itemDescription })
            );
            return EstimateTakeoffActions.createEstimateLineItemSuccess({ item });
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('estimateTakeoff.insertItem.failedInsert'));
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        )
      )
    )
  );

  updateEstimateLineItemQuantity$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.updateEstimateLineItemQuantity),
      concatMap((action) =>
        this.estimateItemService.updateEstimateLineItemQuantity(action.itemId, action.quantity).pipe(
          map((item) => {
            return EstimateTakeoffActions.updateEstimateLineItemQuantitySuccess();
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('estimateTakeoff.updateItem.failedUpdate'));
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        )
      )
    )
  );

  deleteEstimateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.deleteEstimateLineItem),
      concatMap((action) =>
        this.estimateItemService.deleteEstimateLineItem(action.itemId).pipe(
          map((item) => {
            return EstimateTakeoffActions.deleteEstimateLineItemSuccess();
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('estimateTakeoff.deleteItem.failureDelete'));
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        )
      )
    )
  );

  deleteEstimateLineItemSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.deleteEstimateLineItemSuccess),
      switchMap((action) => {
        this.estimateItemService.reloadItems();
        return of(EstimateTakeoffActions.deleteEstimateLineItemReloadSuccess());
      })
    )
  );

  takeoffAssemblyQuantityChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.takeoffQuantityChanged),
      withLatestFrom(this.estimateTakeoffFacade.selectedEstimateLineItem$),
      filter(([action, selectedEstimateLineItem]) => action.quantity && selectedEstimateLineItem.isAssembly),
      switchMap(([action, selectedEstimateLineItem]) => {
        return this.estimateItemService.calculateAssemblyPriceLabor(action.quantity, selectedEstimateLineItem).pipe(
          map((response) => {
            return EstimateTakeoffActions.assemblyQuantityChangedCalculationSuccess({ calculated: response });
          }),
          catchError(() => {
            this.toastService.error('Assembly price and labor information could not be calculated');
            return of(EstimateTakeoffActions.assemblyQuantityChangedCalculationFailed());
          })
        );
      })
    )
  );

  graphicalQuantityChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.takeoffQuantityChanged),
      withLatestFrom(this.estimateTakeoffFacade.selectedEstimateLineItem$),
      filter(([action, selectedEstimateLineItem]) => action.quantity && !selectedEstimateLineItem.isAssembly),
      switchMap(([action, selectedEstimateLineItem]) => {
        return this.priceAndLaborService
          .calculateTotalPriceLabor(
            selectedEstimateLineItem.unitPrice,
            selectedEstimateLineItem.labor,
            selectedEstimateLineItem.quantity,
            selectedEstimateLineItem.priceLaborUnit
          )
          .pipe(
            map((response) => {
              return EstimateTakeoffActions.graphicalQuantityChanged({ priceLaborQuantity: response });
            })
          );
      })
    )
  );
}
