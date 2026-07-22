import { mapTo } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { QuotesOrdersService } from './quotes-orders.service';
import { StateService } from '../application-services/state.service';
import { merge, take } from 'rxjs';
import { Actions, ofType } from '@ngrx/effects';
import { OrdersActions } from '@hcworkspace/sxui/orders/data-access';

@Injectable({
  providedIn: 'root',
})
export class QuotesOrdersListResolver {
  constructor(
    private service: QuotesOrdersService,
    private stateService: StateService,
    private actions$: Actions
  ) {}

  resolve() {
    this.stateService.selectedProject$.pipe(take(1)).subscribe((selectedProject) => {
      this.service.loadQuotesAndOrders(selectedProject.id);
    });

    const success$ = this.actions$.pipe(ofType(OrdersActions.loadOrderSummariesSuccess), mapTo(true));
    const error$ = this.actions$.pipe(ofType(OrdersActions.loadOrderSummariesFailure), mapTo(false));

    return merge(success$, error$).pipe(take(1));
  }
}
