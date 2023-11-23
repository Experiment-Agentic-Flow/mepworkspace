import { takeUntil } from 'rxjs/operators';
import { OrderService, OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Observable, of, Subject } from 'rxjs';
import { OrderSummaryResponse } from '@hcworkspace/sxui/orders/model';

@Component({
  templateUrl: './my-quotes-and-orders.component.html',
  styleUrls: ['./my-quotes-and-orders.component.scss']
})
export class MyQuotesAndOrdersComponent implements OnInit, OnDestroy {

  private unsubscribe$ = new Subject<void>();

  constructor(private ordersFacade: OrdersFacade) { }

  ngOnInit(): void {
    this.loadOrders();
  }

  async loadOrders() {
    this.ordersFacade.refreshOrderSummaries();

    const response = await this.loadOrdersPerPage();

    for (let index = 2; index <= response.totalPages; index++) {
      await this.loadOrdersPerPage(index);
    }
  }

  async loadOrdersPerPage(
    pageNumber = 1,
    pageSize = 100
  ): Promise<{ totalPages: number }> {
    return new Promise((resolve) => {
      this.ordersFacade.loadOrderSummaries(pageNumber, pageSize);
      this.ordersFacade.orderSummaries$.pipe(takeUntil(this.unsubscribe$)).subscribe((response) => {
        if (response) {
          resolve({ totalPages: response.totalPages });
        }
      });
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
