import { ChangeDetectionStrategy, Component, Input, OnDestroy, OnInit } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderLineViewModel, ResolutionEnum } from '@hcworkspace/sxui/orders/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-sxui-order-resolution-cell-template',
  templateUrl: 'order-items-resolution-cell-template.component.html',
  styleUrls: ['./order-items-resolution-cell-template.component.scss'],

  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderItemsResolutionCellTemplateComponent extends BaseCellTemplateComponent implements OnInit, OnDestroy {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  private readonly unsubscribe$ = new Subject<void>();
  private orderLines: OrderLineViewModel[];

  constructor(private ordersFacade: OrdersFacade) {
    super();
  }

  ngOnInit(): void {
    this.ordersFacade.orderLines$.pipe(takeUntil(this.unsubscribe$)).subscribe((orderLines) => {
      this.orderLines = orderLines;
    });
  }

  isResolutionAccepted(cell) {
    return this.orderLines.find((orderLine) => orderLine.id === cell.data.id)?.resolution === ResolutionEnum.Accepted;
  }

  isResolutionDeclined(cell) {
    return this.orderLines.find((orderLine) => orderLine.id === cell.data.id)?.resolution === ResolutionEnum.Declined;
  }

  isResolutionOptionsVisible(cell) {
    return (
      !!cell.data &&
      cell.data.supplierQuantity > 0 &&
      (cell.data.supplierPrice !== cell.data.totalPrice || cell.data.supplierQuantity !== cell.data.quantity)
    );
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
