import { takeUntil } from 'rxjs/operators';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { Component, OnInit, OnDestroy, ChangeDetectorRef, AfterContentChecked } from '@angular/core';
import { Subject } from 'rxjs';
import { OrderViewModel } from '@hcworkspace/sxui/orders/model';

@Component({
  templateUrl: './my-orders.component.html',
  styleUrls: ['./my-orders.component.scss']
})
export class MyOrdersComponent implements OnInit, OnDestroy, AfterContentChecked {

  private unsubscribe = new Subject();
  public orders: OrderViewModel[];

  constructor(
    private ordersFacade: OrdersFacade,
    private ref: ChangeDetectorRef
    ) { }

  ngOnInit(): void {
    this.getOrders();
  }

  private getOrders() {
    this.ordersFacade.orders$.pipe(takeUntil(this.unsubscribe)).subscribe((orders) => {
      this.orders = [...orders];
    });
  }

  ngAfterContentChecked() {
    this.ref.detectChanges();
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
