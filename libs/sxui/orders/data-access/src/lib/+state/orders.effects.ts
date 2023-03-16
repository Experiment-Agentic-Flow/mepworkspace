import { Observable } from 'rxjs';
import { OrderSummary, Paginated } from '@hcworkspace/sxui/orders/model';
import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { forkJoin, of } from 'rxjs';
import { catchError, map, switchMap, mergeMap, concatMapTo, withLatestFrom, take } from 'rxjs/operators';
import { OrderService } from '../services/order.service';
import { TranslocoService } from '@ngneat/transloco';
import * as OrdersActions from './orders.actions';
import { OrdersFacade } from './orders.facade';
import { StateService } from '../application-services/state.service';
import { SyncOrderService } from '../services/sync-order.service';

@Injectable()
export class OrdersEffects {
  createOrders$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrdersActions.createOrders),
      switchMap((action) => {
        return this.orderService.createOrders(action.createOrdersRequest).pipe(
          map((action) => {
            return OrdersActions.createOrdersSuccess({ orderIds: action.orderIds });
          }),
          catchError(() => {
            return of(OrdersActions.createOrdersFailure());
          })
        );
      })
    )
  );

  createOrdersSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrdersActions.createOrdersSuccess),
      map((action) => {
        return OrdersActions.loadOrdersByOrderIds({ orderIds: action.orderIds });
      })
    )
  );

  loadOrdersByOrderIds$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrdersActions.loadOrdersByOrderIds),
      map((action) => {
        return OrdersActions.loadOrder({ id: action.orderIds[0] });
      })
    )
  );

  syncOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrdersActions.syncOrder),
      withLatestFrom(this.stateService.sessionToken$),
      switchMap(([action, sessionToken]) => {
        return this.syncOrderService.syncOrder(action.order, action.orderLines, sessionToken).pipe(
          map((_) => {
            return OrdersActions.syncOrderSuccess({ order: action.order });
          }),
          catchError(() => {
            return of(OrdersActions.syncOrderFailure());
          })
        );
      })
    )
  );

  syncOrderSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrdersActions.syncOrderSuccess),
      concatMapTo(this.ordersFacade.order$.pipe(take(1))),
      mergeMap((order, _) => {
        return [OrdersActions.saveOrder(), OrdersActions.loadOrder({ id: order.id })];
      })
    )
  );

  deleteOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrdersActions.deleteOrder),
      switchMap((action) => {
        return this.orderService.deleteOrder(action.id).pipe(
          map((isDeleted) => {
            if (isDeleted) {
              return OrdersActions.deleteOrderSuccess({ id: action.id });
            } else {
              return OrdersActions.deleteOrderFailure();
            }
          }),
          catchError(() => {
            return of(OrdersActions.deleteOrderFailure());
          })
        );
      })
    )
  );

  loadOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrdersActions.loadOrder),
      switchMap((action) =>
        this.orderService.getOrderById(action.id).pipe(
          map((orderResponse) =>
            OrdersActions.loadOrderSuccess({ orderResponse })),
          catchError(() => {
            return of(OrdersActions.loadOrderFailure());
          })
        )
      )
    )
  )

  loadOrderLines$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrdersActions.loadOrderLines),
      switchMap((action) =>
        this.orderService.getOrderLinesByOrderId(action.id).pipe(
          map((orderLinesView) =>
            OrdersActions.loadOrderLinesSuccess({ orderLinesView })),
          catchError(() => {
            return of(OrdersActions.loadOrderLinesFailure());
          })
        )
      )
    )
  )

  loadOrderSummaries$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrdersActions.loadOrderSummaries),
      switchMap((action) =>
        this.orderService.getOrderSummaries(action.pageNumber, action.pageSize).pipe(
          map((orderSummaries: Paginated<OrderSummary>) => OrdersActions.loadOrderSummariesSuccess({ orderSummaries })),
          catchError(() => {
            return of(OrdersActions.loadOrderSummariesFailure());
          })
        )
      )
    )
  );

  saveOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrdersActions.saveOrder),
      withLatestFrom(this.ordersFacade.order$, this.ordersFacade.orderLines$),
      switchMap(([_, order, orderLines]) => {
        return this.orderService.saveOrder(order, orderLines).pipe(
          map((isSaved) => {
            if (isSaved) {
              return OrdersActions.saveOrderSuccess();
            } else {
              return OrdersActions.saveOrderFailure();
            }
          }),
          catchError(() => {
            return of(OrdersActions.saveOrderFailure());
          })
        );
      })
    )
  );

  sendOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrdersActions.sendOrder),
      withLatestFrom(this.ordersFacade.order$, this.ordersFacade.orderLines$),
      switchMap(([action, order, orderLines]) => {
        const response = this.orderService.sendOrder(order, orderLines, action.emailRequest);
        return response.pipe(
          map((isSaved) => {
            if (isSaved) {
              return OrdersActions.sendOrderSuccess();
            } else {
              return OrdersActions.sendOrderFailure();
            }
          }),
          catchError(() => {
            return of(OrdersActions.sendOrderFailure());
          })
        );
      })
    )
  );

  loadOrderSummariesByProjectId$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrdersActions.loadOrderSummariesByProjectId),
      switchMap((action) => {
        return this.orderService.getOrderSummaries(action.pageNumber, action.pageSize, action.projectId).pipe(
          map((orderSummaries: Paginated<OrderSummary>) =>
            OrdersActions.loadOrderSummariesByProjectIdSuccess({ orderSummaries })
          ),
          catchError(() => {
            return of(OrdersActions.loadOrderSummariesByProjectIdFailure());
          })
        );
      })
    )
  );

  orderSelected$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrdersActions.orderSelected),
      map((action) => OrdersActions.loadOrder({ id: action.id }))
    )
  );

  orderLineRecalculated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrdersActions.orderLineQuantityUpdated),
      withLatestFrom(this.ordersFacade.orderLines$),
      switchMap(([action, orderLines]) => {
        let orderLineItem = orderLines.find((ol) => ol.id === action.lineId);
        return this.orderService
          .calculateOrderLineTotalPrice(orderLineItem.unitPrice, orderLineItem.uom, action.newQuantity)
          .pipe(
            map((totalPrice) =>
              OrdersActions.orderLineRecalculateSuccess({
                lineId: action.lineId,
                newQuantity: action.newQuantity,
                newTotalPrice: totalPrice,
              })
            ),
            catchError(() => {
              return of(
                OrdersActions.orderLineRecalculateFailure({
                  lineId: action.lineId,
                  oldQuantity: orderLineItem.quantity,
                })
              );
            })
          );
      })
    )
  );

  constructor(
    private actions$: Actions,
    private orderService: OrderService,
    private syncOrderService: SyncOrderService,
    private stateService: StateService,
    protected translocoService: TranslocoService,
    private ordersFacade: OrdersFacade
  ) {}
}
