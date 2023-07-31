import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { take } from 'rxjs/operators';
import { BomBreadcrumbsService } from '../../../services/bom-breadcrumbs.service';
import { OrderLineModel } from '@hcworkspace/sxui/procurement-projects/model';

@Component({
  selector: 'mep-order-notification-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'orderNotificationCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div class="order-notification" *ngIf="cell.value?.length > 0">
        <a class="order-number-notification" href="javascript:;" (click)="navigateToOrders(cell.data.orders)"> {{ cell.value.length }} </a>
        <img class="order-icon-notification" src="assets/images/order-notification.svg" />
      </div>
    </div>
  `,
  styleUrls: ['./order-notification-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderNotificationCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private router: Router, private bomBreadcrumbsService: BomBreadcrumbsService) {
    super();
  }

  navigateToOrders(orders: OrderLineModel[]) {
    const orderIds = orders.map((orderedDetail) => orderedDetail.orderId);

    this.bomBreadcrumbsService.projectBreadCrumbs$.pipe(take(1)).subscribe((breadCrumbs) => {
      this.router.navigate(['/orders'], {
        queryParams: { orderIds: orderIds },
        state: {
          breadCrumbs: [...breadCrumbs],
        },
      });
    });
  }
}
