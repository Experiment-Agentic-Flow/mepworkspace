import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';

import * as OrdersActions from './orders.actions';
import * as OrdersSelectors from './orders.selectors';

import { CreateOrdersRequest } from '@hcworkspace/sxui/orders/model';
import { Breadcrumb } from '@hcworkspace/shared/legacy/ui';

@Injectable()
export class OrdersFacade {
  orderIds$ = this.store.select(OrdersSelectors.getOrderIds);
  order$ = this.store.select(OrdersSelectors.getOrder);
  orderLines$ = this.store.select(OrdersSelectors.getOrderLines);
  ordersBreadcrumbs$ = this.store.select(OrdersSelectors.getOrdersBreadcrumbs);

  isCreateOrdersSuccess$ = this.actions$.pipe(ofType(OrdersActions.createOrdersSuccess));
  isCreateOrdersFailure$ = this.actions$.pipe(ofType(OrdersActions.createOrdersFailure));
  isDeleteOrderSuccess$ = this.actions$.pipe(ofType(OrdersActions.deleteOrderSuccess));
  isDeleteOrderFailure$ = this.actions$.pipe(ofType(OrdersActions.deleteOrderFailure));
  isLoadOrder$ = this.actions$.pipe(ofType(OrdersActions.loadOrder));

  constructor(private store: Store, private actions$: Actions) {}

  createOrders(createOrdersRequest: CreateOrdersRequest) {
    this.store.dispatch(OrdersActions.createOrders({ createOrdersRequest }));
  }

  deleteOrder(id: string) {
    this.store.dispatch(OrdersActions.deleteOrder({ id }));
  }

  deleteOrderLine(id: string) {
    this.store.dispatch(OrdersActions.deleteOrderLine({ id }));
  }

  orderSelected(id: string) {
    this.store.dispatch(OrdersActions.orderSelected({ id }));
  }

  orderLineQuantityUpdated(lineId: string, unitPrice: number, uom: number, oldQuantity: number, newQuantity: number) {
    this.store.dispatch(OrdersActions.orderLineQuantityUpdated({ lineId, unitPrice, uom, oldQuantity, newQuantity }));
  }

  setOrdersBreadcrumbs(ordersBreadcrumbs: Breadcrumb[]) {
    this.store.dispatch(OrdersActions.setOrdersBreadcrumbs({ ordersBreadcrumbs }));
  }
}
