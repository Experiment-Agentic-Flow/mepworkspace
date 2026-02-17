import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { take } from 'rxjs/operators';
import { OrderLineModel } from '@hcworkspace/sxui/procurement-projects/model';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';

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
          @if (getCountByPhaseType('quote', cell.data.orders); as quotesCount) {
            <div class="notification margin-right-12">
              <a
                data-test-field="quotesCount"
                class="number-notification"
                href="javascript:;"
                (click)="navigateByPhaseType('quote', cell.data.orders)"
              >
                {{ quotesCount }}
              </a>
              <img data-test-field="quoteIcon" class="icon-notification" src="assets/images/quote-notification.svg" />
            </div>
          }

          <dx-tooltip [target]="quote" position="bottom" showEvent="dxhoverstart" hideEvent="dxhoverend">
            <span data-test-field="quoteTooltip">{{ t('bomGrid.quotesTooltip') }}</span>
          </dx-tooltip>
        </div>

        <div #order>
          @if (getCountByPhaseType('order', cell.data.orders); as ordersCount) {
            <div class="notification">
              <a
                data-test-field="ordersCount"
                class="number-notification"
                href="javascript:;"
                (click)="navigateByPhaseType('order', cell.data.orders)"
              >
                {{ ordersCount }}
              </a>
              <img data-test-field="orderIcon" class="icon-notification" src="assets/images/order-notification.svg" />
            </div>
          }

          <dx-tooltip [target]="order" position="bottom" showEvent="dxhoverstart" hideEvent="dxhoverend">
            <span data-test-field="orderTooltip">{{ t('bomGrid.ordersTooltip') }}</span>
          </dx-tooltip>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./quote-and-order-notification-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class QuoteAndOrderNotificationCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(
    private router: Router,
    private ordersFacade: OrdersFacade
  ) {
    super();
  }

  getCountByPhaseType(phaseType: string, data: OrderLineModel[]) {
    return data.filter((x) => x.phaseType?.toLowerCase() === phaseType).length;
  }

  navigateByPhaseType(phaseType: string, data: OrderLineModel[]) {
    const ids = data.filter((x) => x.phaseType?.toLowerCase() === phaseType).map((x) => x.orderId);

    this.ordersFacade.ordersBreadcrumbs$.pipe(take(1)).subscribe((breadcrumbs) => {
      this.router.navigate(['orders'], {
        queryParams: { ids: ids },
        state: {
          breadcrumbs: [...breadcrumbs],
        },
      });
    });
  }
}
