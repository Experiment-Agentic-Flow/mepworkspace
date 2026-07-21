import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';

import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { PhaseTypeEnum } from '@hcworkspace/sxui/orders/model';

@Component({
  selector: 'mep-sxui-order-selection',
  templateUrl: './order-selection.component.html',
  styleUrls: ['./order-selection.component.scss'],
  standalone: false,
})
export class OrderSelectionComponent implements OnInit, OnDestroy {
  @Output() orderSelected = new EventEmitter<string>();

  ids: string[];
  selectedIndex: number;
  private unsubscribe$ = new Subject<void>();
  isQuote = false;

  constructor(private ordersFacade: OrdersFacade) {}

  ngOnInit(): void {
    this.ordersFacade.orderIds$.pipe(takeUntil(this.unsubscribe$)).subscribe((orderIds) => {
      this.ids = orderIds;
    });
    this.ordersFacade.order$
      .pipe(
        filter((order) => !!order),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((order) => {
        this.isQuote = order.phaseType === PhaseTypeEnum.Quote;
        this.selectedIndex = this.ids.indexOf(order.id);
      });
  }

  onOrderSelected(index: number) {
    this.orderSelected.emit(this.ids[index]);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
