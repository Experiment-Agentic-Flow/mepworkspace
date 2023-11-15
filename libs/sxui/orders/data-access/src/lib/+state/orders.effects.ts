import { OrderLineResponse, OrderSummaryResponse, ProcurementPage } from '@hcworkspace/sxui/orders/model';
import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { forkJoin, of } from 'rxjs';
import { catchError, map, switchMap, mergeMap, concatMapTo, withLatestFrom, take, concatMap } from 'rxjs/operators';
import { OrderService } from '../services/order.service';
import { TranslocoService } from '@ngneat/transloco';
import * as OrdersActions from './orders.actions';
import { OrdersFacade } from './orders.facade';
import { StateService } from '../application-services/state.service';
import { SyncOrderService } from '../services/sync-order.service';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';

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
        return OrdersActions.loadOrder({ orderId: action.orderIds[0] });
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
          catchError((response) => {
            const errors: Object = response.error.errors;
            let reason = errors[Object.keys(errors)[0]][0];

            if(reason.includes('Identifier')) {
              reason = reason.replace('Identifier', 'Catalog Number');
            }

            return of(OrdersActions.syncOrderFailure({ reason: reason }));
          })
        );
      })
    )
  );

  syncOrderSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrdersActions.syncOrderSuccess),
      concatMapTo(this.ordersFacade.order$.pipe(take(1))),
      mergeMap((_) => {
        return [OrdersActions.saveOrder()];
      })
    )
  );

  deleteOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrdersActions.deleteOrder),
      switchMap((action) => {
        return this.orderService.deleteOrder(action.id).pipe(
          map((response) => {
            if (response.status === 204) {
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

  deleteOrderLine$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrdersActions.deleteOrderLine),
      concatMap((action) => {
        return this.orderService.deleteOrderLine(action.orderLineId).pipe(
          map((response) => {
            if(response.status !== 204) {
              return OrdersActions.deleteOrderLineFailure({ errorMessage: response.body });
            }

            return OrdersActions.deleteOrderLineSuccess({ orderLineId: action.orderLineId });
          })
        )
      }),
      catchError((error) => {
        return of(OrdersActions.deleteOrderLineFailure({ errorMessage: error }));
      })
    )
  );

  loadOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrdersActions.loadOrder),
      switchMap((action) => {
        return forkJoin([
          this.orderService.getOrderById(action.orderId),
          this.orderService.getOrderLinesByOrderId(action.orderId, action.pageNumber, action.pageSize),
        ]).pipe(
          map(([orderResponse, orderLineResponse]) => {
            return OrdersActions.loadOrderSuccess({ orderResponse, orderLineResponse });
          }),
          catchError(() => {
            return of(OrdersActions.loadOrderFailure());
          })
        );
      })
    )
  );

  loadOrderSummaries$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrdersActions.loadOrderSummaries),
      switchMap((action) =>
        this.orderService.getOrderSummaries(action.pageNumber, action.pageSize).pipe(
          map((orderSummaries: ProcurementPage<OrderSummaryResponse>) => OrdersActions.loadOrderSummariesSuccess({ orderSummaries })),
          catchError(() => {
            return of(OrdersActions.loadOrderSummariesFailure());
          })
        )
      )
    )
  );

  updateOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrdersActions.saveOrder),
      withLatestFrom(this.ordersFacade.order$, this.ordersFacade.orderLines$),
      switchMap(([_, order, orderLines]) => {
        return forkJoin([
          this.orderService.updateOrder(order),
          this.orderService.updateOrderLine(order.id, orderLines)
        ]).pipe(
          map(([updateOrderResponse, updateOrderLineResponse]) => {
            if(updateOrderResponse.status === 204 && updateOrderLineResponse.missingCount === 0) {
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

  updateOrderLines$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrdersActions.saveOrderLines),
      withLatestFrom(this.ordersFacade.order$, this.ordersFacade.orderLines$),
      switchMap(([action, order, orderLines]) => {
        orderLines = {
          items: orderLines.items.filter(item => action.orderLineIds.includes(item.id))
        } as Paginated<OrderLineResponse>;

        return this.orderService.updateOrderLine(order.id, orderLines).pipe(
          map((updateOrderLineResponse) => {
            if(updateOrderLineResponse.missingCount === 0) {
              return OrdersActions.saveOrderLinesSuccess();
            } else {
              return OrdersActions.saveOrderLinesFailure();
            }
          }),
          catchError(() => {
            return of(OrdersActions.saveOrderLinesFailure());
          })
        )
      })
    )
  );

  setResolutionSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrdersActions.setOrderLinesResolution, OrdersActions.setOrderLineResolution),
      mergeMap(action => {
        switch (action.type) {
          case OrdersActions.setOrderLinesResolution.type:
            return [OrdersActions.saveOrderLines({ orderLineIds: action.linesIds })];
          case OrdersActions.setOrderLineResolution.type:
            return [OrdersActions.saveOrderLines({ orderLineIds: [action.lineId] })];
          }
      })
    )
  );

  sendOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrdersActions.sendOrder),
      withLatestFrom(this.ordersFacade.order$, this.ordersFacade.orderLines$),
      switchMap(([action, order, orderLines]) => {
        const response = this.orderService.sendOrder(order, orderLines.items, action.emailRequest);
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
          map((orderSummaries: ProcurementPage<OrderSummaryResponse>) =>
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
      map((action) => OrdersActions.loadOrder({ orderId: action.id }))
    )
  );

  orderLineRecalculated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrdersActions.orderLineQuantityUpdated),
      withLatestFrom(this.ordersFacade.orderLines$),
      switchMap(([action, orderLines]) => {
        let orderLineItem = orderLines.items.find((ol) => ol.id === action.lineId);
        return this.orderService
          .calculateOrderLineTotalPrice(orderLineItem.requestPricing.unitPrice, orderLineItem.requestPricing.uomQuantity, action.newQuantity)
          .pipe(
            map((totalPrice) =>
              OrdersActions.orderLineRecalculateSuccess({
                lineId: action.lineId,
                newQuantity: action.newQuantity,
                newTotalCost: totalPrice,
              })
            ),
            catchError(() => {
              return of(
                OrdersActions.orderLineRecalculateFailure({
                  lineId: action.lineId,
                  oldQuantity: orderLineItem.requestPricing.quantity,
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
