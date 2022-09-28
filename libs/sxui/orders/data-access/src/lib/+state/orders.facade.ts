import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';

import * as OrdersActions from './orders.actions';
import * as OrdersSelectors from './orders.selectors';

import { CreateOrdersRequest, OrderLineViewModel, OrderViewModel } from '@hcworkspace/sxui/orders/model';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { mapTo } from 'rxjs/operators';

@Injectable()
export class OrdersFacade {
  orderIds$ = this.store.select(OrdersSelectors.getOrderIds);
  order$ = this.store.select(OrdersSelectors.getOrder);
  orders$ = this.store.select(OrdersSelectors.getOrders);
  orderLines$ = this.store.select(OrdersSelectors.getOrderLines);
  activeOrderLines$ = this.store.select(OrdersSelectors.getActiveOrderLines);
  ordersBreadcrumbs$ = this.store.select(OrdersSelectors.getOrdersBreadcrumbs);

  isCreateOrdersSuccess$ = this.actions$.pipe(ofType(OrdersActions.createOrdersSuccess));
  isCreateOrdersFailure$ = this.actions$.pipe(ofType(OrdersActions.createOrdersFailure));
  isDeleteOrderSuccess$ = this.actions$.pipe(ofType(OrdersActions.deleteOrderSuccess));
  isDeleteOrderFailure$ = this.actions$.pipe(ofType(OrdersActions.deleteOrderFailure));
  isSaveOrderSuccess$ = this.actions$.pipe(ofType(OrdersActions.saveOrderSuccess));
  isSaveOrderFailure$ = this.actions$.pipe(ofType(OrdersActions.saveOrderFailure));
  isLoadOrder$ = this.actions$.pipe(ofType(OrdersActions.loadOrder));
  isRecalculateOrderLineFailure$ = this.actions$.pipe(ofType(OrdersActions.orderLineRecalculateFailure));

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

  saveOrder(order: OrderViewModel) {
    this.store.dispatch(OrdersActions.saveOrder({ order }));
  }

  orderLineQuantityUpdated(lineId: string, newQuantity: number) {
    this.store.dispatch(OrdersActions.orderLineQuantityUpdated({ lineId, newQuantity }));
  }

  setOrdersBreadcrumbs(ordersBreadcrumbs: Breadcrumb[]) {
    this.store.dispatch(OrdersActions.setOrdersBreadcrumbs({ ordersBreadcrumbs }));
  }

  loadOrders() {
    this.store.dispatch(OrdersActions.loadOrders());
  }

  loadOrdersByProjectId(projectId: string) {
    this.store.dispatch(OrdersActions.loadOrdersByProjectId({ projectId }));
  }

  loadOrder(id: string){
    this.store.dispatch(OrdersActions.loadOrder({id}));
  }

  setOrderId(id: string){
    this.store.dispatch(OrdersActions.setOrderId({id}))
  }

}
