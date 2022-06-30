import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { filter, take, takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';

import { ConfirmationDialog } from '@hcworkspace/shared/legacy/ui';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrdersComponent } from '../../containers/orders/orders.component';
import { OrdersCanDeactivateGuard } from '../../services/orders-can-deactivate.guard';

@Component({
  selector: 'mep-sxui-order-selection',
  templateUrl: './order-selection.component.html',
  styleUrls: ['./order-selection.component.scss'],
})
export class OrderSelectionComponent implements OnInit, OnDestroy {
  orderIds: string[];
  selectedOrderIndex: number;
  private unsubscribe$ = new Subject();

  constructor(
    private ordersComponent: OrdersComponent,
    private ordersFacade: OrdersFacade,
    private confirmationDialog: ConfirmationDialog,
    private translocoService: TranslocoService
  ) {}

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
    const canDeactivateGuard = new OrdersCanDeactivateGuard(this.confirmationDialog, this.translocoService);
    const allowNav$ = canDeactivateGuard.canDeactivate(this.ordersComponent, null, null) as Observable<boolean>;
    allowNav$.pipe(take(1)).subscribe((allowNav) => {
      if (allowNav) {
        this.ordersComponent.hasUnsavedChanges = false;
        this.ordersFacade.orderSelected(this.orderIds[index]);
      }
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
