import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { OrderService } from '../services/order.service';

import * as OrdersActions from './orders.actions';

@Injectable()
export class OrdersEffects {
  createOrders$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrdersActions.createOrders),
      switchMap((action) => {
        return this.orderService.createOrders(action.createOrdersRequest).pipe(
          map((orderHeaderIds) => {
            return OrdersActions.createOrdersSuccess({ orderHeaderIds });
          }),
          catchError(() => {
            return of(OrdersActions.createOrdersFailure());
          })
        );
      })
    )
  );

  constructor(private actions$: Actions, private orderService: OrderService) {}
}
