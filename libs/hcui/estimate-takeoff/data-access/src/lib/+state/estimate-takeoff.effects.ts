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
    private translocoService: TranslocoService
  ) { }

  createEstimateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.createLineItem),
      concatMap((action) =>
        this.estimateItemService.createEstimateLineItem(action.item).pipe(
          map((item) => {
            const itemDescription = item.itemDescription;
            this.toastService.success(
              this.translocoService.translate('estimateTakeoff.insertItem.successInsert', { itemDescription })
            );
            return EstimateTakeoffActions.createLineItemSuccess({ item });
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
      ofType(EstimateTakeoffActions.updateLineItemQuantity),
      concatMap((action) =>
        this.estimateItemService.updateEstimateLineItemQuantity(action.itemId, action.quantity).pipe(
          map((item) => {
            return EstimateTakeoffActions.updateLineItemQuantitySuccess();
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
      ofType(EstimateTakeoffActions.deleteLineItem),
      concatMap((action) =>
        this.estimateItemService.deleteEstimateLineItem(action.itemId).pipe(
          map((item) => {
            return EstimateTakeoffActions.deleteLineItemSuccess();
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
      ofType(EstimateTakeoffActions.deleteLineItemSuccess),
      switchMap((action) => {
        this.estimateItemService.reloadItems();
        return of(EstimateTakeoffActions.deleteLineItemReloadSuccess());
      })
    )
  );

  takeoffAssemblyQuantityChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.updateSelectedLineItemQuantity),
      withLatestFrom(this.estimateTakeoffFacade.selectedLineItem$),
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

  loadTotalLaborFromEstimateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.loadTotalLaborFromEstimateLineItem),
      switchMap((action) => {
        return this.estimateItemService.loadTotalLaborFromEstimateLineItem(action.selectedEstimateId).pipe(
          map(response => {
            return EstimateTakeoffActions.loadTotalLaborFromEstimateLineItemSuccess({labor:  response})
          }),
          catchError((e) => {
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        )
      })
    )
  );

  loadTotalPriceFromEstimateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.loadTotalPriceFromEstimateLineItem),
      switchMap((action) => {
        return this.estimateItemService.loadTotalPriceFromEstimateLineItem(action.selectedEstimateId).pipe(
          map(response => {
            return EstimateTakeoffActions.loadTotalPriceFromEstimateLineItemSuccess({price:  response})
          }),
          catchError((e) => {
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        )
      })
    )
  );

  loadLaborDetailFromEstimateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.loadLaborDetailFromEstimateLineItem),
      switchMap((action) => {
        return this.estimateItemService.loadLaborDetailFromEstimateLineItem(action.selectedEstimateId).pipe(
          map(response => {
            return EstimateTakeoffActions.loadLaborDetailFromEstimateLineItemSuccess({breakdowns:  response})
          }),
          catchError((e) => {
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        )
      })
    )
  );
}
