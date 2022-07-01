import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';

import * as OrdersActions from './orders.actions';
import * as OrdersSelectors from './orders.selectors';

import { CreateOrdersRequest } from '@hcworkspace/sxui/orders/model';

@Injectable()
export class OrdersFacade {
  orderIds$ = this.store.select(OrdersSelectors.getOrderIds);
  isCreateOrdersSuccess$ = this.actions$.pipe(ofType(OrdersActions.createOrdersSuccess));
  isCreateOrdersFailure$ = this.actions$.pipe(ofType(OrdersActions.createOrdersFailure));
  isLoadOrder$ = this.actions$.pipe(ofType(OrdersActions.loadOrder));
  order$ = this.store.select(OrdersSelectors.getOrder);
  orderLines$ = this.store.select(OrdersSelectors.getOrderLines);

  constructor(private store: Store, private actions$: Actions) {}

  createOrders(createOrdersRequest: CreateOrdersRequest) {
    this.store.dispatch(OrdersActions.createOrders({ createOrdersRequest }));
  }

  orderSelected(id: string) {
    this.store.dispatch(OrdersActions.orderSelected({ id }));
  }
}
