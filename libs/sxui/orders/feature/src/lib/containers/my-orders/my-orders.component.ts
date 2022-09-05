import { OrderViewModel } from './../../../../../model/src/lib/models/order-view-model';
import { takeUntil } from 'rxjs/operators';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';

@Component({
  templateUrl: './my-orders.component.html',
  styleUrls: ['./my-orders.component.scss']
})
export class MyOrdersComponent implements OnInit, OnDestroy {

  private unsubscribe = new Subject();
  private orders: OrderViewModel[];

  constructor(private ordersFacade: OrdersFacade) { }

  ngOnInit(): void {
    this.ordersFacade.loadOrders();
    this.getOrders();
  }

  private getOrders() {
    this.ordersFacade.orders$.pipe(takeUntil(this.unsubscribe)).subscribe((orders) => {
      this.orders = [...orders];
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
