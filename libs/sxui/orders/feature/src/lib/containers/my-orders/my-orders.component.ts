import { takeUntil } from 'rxjs/operators';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { Component, OnInit, OnDestroy, ChangeDetectorRef, AfterContentChecked } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { OrderSummary, Paginated } from '@hcworkspace/sxui/orders/model';

@Component({
  templateUrl: './my-orders.component.html',
  styleUrls: ['./my-orders.component.scss']
})
export class MyOrdersComponent implements OnInit, OnDestroy {

  private unsubscribe = new Subject();

  orderSummaries$: Observable<OrderSummary[]>;

  constructor(
    private ordersFacade: OrdersFacade
    ) { }

  ngOnInit(): void {
    this.getOrders();
  }

  private getOrders() {
    const defaultPageNumber = 1;
    const defaulgPageSize = 25;

    this.orderSummaries$ = this.ordersFacade.orderSummaries$;
    this.ordersFacade.loadOrderSummaries(defaultPageNumber, defaulgPageSize);
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
