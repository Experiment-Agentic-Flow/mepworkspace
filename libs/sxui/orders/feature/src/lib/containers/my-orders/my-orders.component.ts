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
    let orderSummaries: OrderSummary[] = [];
    let numberOfPages = 0;

    this.ordersFacade.orderSummaries$.pipe(takeUntil(this.unsubscribe)).subscribe((orderSummaries) => {
      numberOfPages = orderSummaries?.totalPages;
    });

    for(let index = 1; index <= numberOfPages; index++)
    {
      this.orderSerice.getOrderSummaries(index, 100).pipe(
        map(
          (pageResult) =>
            <Paginated<OrderSummary>>{
              ...pageResult,
              items: [...pageResult?.items].map(
                (orderSummaries) => <OrderSummary>{ ...orderSummaries }
              ),
            }
        )).subscribe((order) => {
          order.items.forEach((element) => {
            orderSummaries.push(element);
          });

          this.orderSummaries$ = of(orderSummaries);
        });
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
