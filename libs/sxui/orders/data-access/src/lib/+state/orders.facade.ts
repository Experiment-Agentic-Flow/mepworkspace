import { Injectable } from '@angular/core';
import { CreateOrdersRequest } from '@hcworkspace/sxui/orders/model';
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';

import * as OrdersActions from './orders.actions';
import * as OrdersSelectors from './orders.selectors';

@Injectable()
export class OrdersFacade {
  orderHeaderIds$ = this.store.pipe(select(OrdersSelectors.getOrderHeaderIds));
  isCreateOrdersSuccess$ = this.actions$.pipe(ofType(OrdersActions.createOrdersSuccess));
  isCreateOrdersFailure$ = this.actions$.pipe(ofType(OrdersActions.createOrdersFailure));

  constructor(private store: Store, private actions$: Actions) {}

  createOrders(createOrdersRequest: CreateOrdersRequest) {
    this.store.dispatch(OrdersActions.createOrders({ createOrdersRequest }));
  }
}
