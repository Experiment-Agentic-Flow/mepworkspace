import { mapTo, take } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { OrdersActions } from '@hcworkspace/sxui/orders/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { merge } from 'rxjs';
import { QuotesOrdersService } from './quotes-orders.service';

@Injectable({
  providedIn: 'root',
})
export class MyQuotesOrdersResolver {
  constructor(
    private service: QuotesOrdersService,
    private actions$: Actions
  ) {}

  resolve() {
    this.service.loadQuotesAndOrders();

    const success$ = this.actions$.pipe(ofType(OrdersActions.loadOrderSummariesSuccess), mapTo(true));
    const error$ = this.actions$.pipe(ofType(OrdersActions.loadOrderSummariesFailure), mapTo(false));

    return merge(success$, error$).pipe(take(1));
  }
}
