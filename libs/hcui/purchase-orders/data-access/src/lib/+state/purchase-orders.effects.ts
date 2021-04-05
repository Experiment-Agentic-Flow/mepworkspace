import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { PurchaseOrdersFacade } from './purchase-orders.facade';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';

import { of } from 'rxjs';
import {
  loadPurchaseOrdersFailure,
  loadPurchaseOrdersSuccess,
  PurchaseOrdersActionTypes,
  savePurchaseOrder,
  savePurchaseOrderFailure,
  savePurchaseOrderSuccess,
} from './purchase-orders.actions';
import * as PurchaseOrdersAction from './purchase-orders.actions';
import { PurchaseOrdersService } from '../services/purchase-orders.service';
import { PurchaseOrder } from '@hcworkspace/data-models/contract-management-models';
import { switchMap, map, catchError, withLatestFrom, exhaustMap, tap } from 'rxjs/operators';

@Injectable()
export class PurchaseOrdersEffects {
  constructor(
    private actions$: Actions,
    private purchaseOrdersFacade: PurchaseOrdersFacade,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private purchaseOrdersService: PurchaseOrdersService
  ) {}

  deletePurchaseOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PurchaseOrdersAction.deletePurchaseOrder),
      switchMap((action) => {
        return this.purchaseOrdersService.deletePurchaseOrder(action.payload).pipe(
          map(() => PurchaseOrdersAction.deletePurchaseOrderSuccess({ payload: action.payload })),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('purchaseOrders.failedDeletePurchaseOrder'));
            return of(PurchaseOrdersAction.deletePurchaseOrderFailure());
          })
        );
      })
    )
  );

  loadPurchaseOrders$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PurchaseOrdersActionTypes.LoadPurchaseOrders),
      withLatestFrom(this.purchaseOrdersFacade.loadedPurchaseOrdersStatus$, this.purchaseOrdersFacade.purchaseOrders$),
      switchMap(([_, loadedPurchaseOrdersStatus, purchaseOrders]) =>
        loadedPurchaseOrdersStatus
          ? of(loadPurchaseOrdersSuccess({ payload: purchaseOrders }))
          : this.purchaseOrdersService.getPurchaseOrders().pipe(
              map((purchaseOrders: PurchaseOrder[]) => loadPurchaseOrdersSuccess({ payload: purchaseOrders })),
              catchError(() => {
                this.toastService.error(this.translocoService.translate('purchaseOrders.failedLoadPurchaseOrders'));
                return of(loadPurchaseOrdersFailure());
              })
            )
      )
    )
  );

  savePurchaseOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(savePurchaseOrder),
      exhaustMap((action) => {
        return this.purchaseOrdersService.savePurchaseOrder(action.payload).pipe(
          map((savedPurchaseOrder: PurchaseOrder) => savePurchaseOrderSuccess({ payload: savedPurchaseOrder })),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('purchaseOrders.failedSavePurchaseOrder'));
            return of(savePurchaseOrderFailure());
          })
        );
      })
    )
  );
}
