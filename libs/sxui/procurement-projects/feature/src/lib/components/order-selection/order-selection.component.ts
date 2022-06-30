import { Component, OnDestroy, OnInit } from '@angular/core';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-sxui-order-selection',
  templateUrl: './order-selection.component.html',
  styleUrls: ['./order-selection.component.scss'],
})
export class OrderSelectionComponent implements OnInit, OnDestroy {
  orderIds: string[];
  selectedOrderIndex: number;
  private unsubscribe$ = new Subject();

  constructor(private ordersFacade: OrdersFacade) {}

  ngOnInit(): void {
    this.ordersFacade.orderIds$.pipe(takeUntil(this.unsubscribe$)).subscribe((orderIds) => {
      this.orderIds = orderIds;
    });
    this.ordersFacade.order$
      .pipe(
        filter((order) => !!order),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((order) => {
        this.selectedOrderIndex = this.orderIds.indexOf(order.id);
      });
  }

  onOrderSelected(index: number) {
    this.ordersFacade.orderSelected(this.orderIds[index]);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
