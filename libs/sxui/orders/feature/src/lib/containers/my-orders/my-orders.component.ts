import { map, takeUntil } from 'rxjs/operators';
import { OrderService, OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Observable, of, Subject } from 'rxjs';
import { OrderSummary, Paginated } from '@hcworkspace/sxui/orders/model';

@Component({
  templateUrl: './my-orders.component.html',
  styleUrls: ['./my-orders.component.scss']
})
export class MyOrdersComponent implements OnInit, OnDestroy {

  private unsubscribe = new Subject();

  orderSummaries$: Observable<OrderSummary[]>;

  constructor(
    private ordersFacade: OrdersFacade,
    private orderSerice: OrderService
    ) { }

  ngOnInit(): void {
    this.getOrders();
  }

  private getOrders() {
    let results: OrderSummary[] = [];

    this.ordersFacade.loadOrderSummaries();
    this.ordersFacade.orderSummaries$.pipe(takeUntil(this.unsubscribe)).subscribe((orderSummaries) => {
      if(orderSummaries !== undefined) {
        results = [...orderSummaries?.items]
      }

      for(let index = 2; index <= orderSummaries?.totalPages; index++)
      {
        this.orderSerice.getOrderSummaries(index).pipe(
          map(
            (pageResult) =>
              <Paginated<OrderSummary>>{
                ...pageResult,
                items: [...pageResult?.items].map(
                  (orderSummaries) => <OrderSummary>{ ...orderSummaries }
                ),
              }
          )).subscribe((order) => {
            order.items.forEach((item) => {
              results.push(item);
            });
          });
      }

      this.orderSummaries$ = of(results);
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
