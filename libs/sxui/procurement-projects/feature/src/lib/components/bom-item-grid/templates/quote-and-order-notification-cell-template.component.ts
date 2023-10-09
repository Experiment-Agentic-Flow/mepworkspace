import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { take } from 'rxjs/operators';
import { BomBreadcrumbsService } from '../../../services/bom-breadcrumbs.service';
import { OrderLineModel } from '@hcworkspace/sxui/procurement-projects/model';

@Component({
  selector: 'mep-quote-and-order-notification-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'quoteAndOrderNotificationCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div class="container" *transloco="let t; read: 'procurementProjects.projectDetails'">
        <div #quote>
          <div class="notification margin-right-12" *ngIf="getCountByPhaseType('quote', cell.data.orders) as quotesCount">
            <a data-test-field="quotesCount" class="number-notification" href="javascript:;" (click)="navigateByPhaseType('quote', cell.data.orders)"> {{ quotesCount }} </a>
            <img data-test-field="quoteIcon" class="icon-notification" src="assets/images/quote-notification.svg" />
          </div>

          <dx-tooltip [target]="quote" position="bottom" showEvent="dxhoverstart" hideEvent="dxhoverend">
            <span data-test-field="quoteTooltip">{{ t('bomGrid.quotesTooltip') }}</span>
          </dx-tooltip>
        </div>

        <div #order>
          <div class="notification" *ngIf="getCountByPhaseType('order', cell.data.orders) as ordersCount">
            <a data-test-field="ordersCount" class="number-notification" href="javascript:;" (click)="navigateByPhaseType('order', cell.data.orders)"> {{ ordersCount }} </a>
            <img data-test-field="orderIcon" class="icon-notification" src="assets/images/order-notification.svg" />
          </div>

          <dx-tooltip [target]="order" position="bottom" showEvent="dxhoverstart" hideEvent="dxhoverend">
            <span data-test-field="orderTooltip">{{ t('bomGrid.ordersTooltip') }}</span>
          </dx-tooltip>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./quote-and-order-notification-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuoteAndOrderNotificationCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private router: Router, private bomBreadcrumbsService: BomBreadcrumbsService) {
    super();
  }

  getCountByPhaseType(phaseType: string, data: OrderLineModel[]) {
    return data.filter(x => x.phaseType?.toLowerCase() === phaseType).length;
  }

  navigateByPhaseType(phaseType: string, data: OrderLineModel[]) {
    const ids = data.filter(x => x.phaseType?.toLowerCase() === phaseType)
                    .map((x) => x.orderId);

    this.bomBreadcrumbsService.projectBreadCrumbs$.pipe(take(1)).subscribe((breadCrumbs) => {
      this.router.navigate(['/orders'], {
        queryParams: { ids: ids },
        state: {
          breadCrumbs: [...breadCrumbs],
        },
      });
    });
  }
}
