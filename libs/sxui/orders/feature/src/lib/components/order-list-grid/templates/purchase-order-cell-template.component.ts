import { StateService } from '../../../application-services/state.service';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { map, take } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { OrderSummaryResponse } from '@hcworkspace/sxui/orders/model';

@Component({
  selector: 'mep-purchase-order-cell-template',
  template: `
    <div
      #purchaseOrderElement
      *dxTemplate="let cell of 'purchaseOrderTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      class="text-wrap"
    >
      <a href="javascript:;" (click)="navigateToOrders(cell.data)">{{ cell.data.number }}</a>

      <div>
        <dx-tooltip
          *ngIf="cell.data.number"
          [target]="purchaseOrderElement"
          position="bottom"
          animation="{show: {delay:300}}"
          showEvent="dxhoverstart"
          hideEvent="dxhoverend"
        >
          <div class="multiline">{{ cell.data.number }}</div>
        </dx-tooltip>
      </div>
    </div>
  `,
  styles: [
    `
      .text-wrap {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .multiline {
        max-width: 200px;
        white-space: normal;
        word-wrap: break-word;
      }
    `,
  ],
})
export class PurchaseOrderCellTemplateComponent {
  constructor(private router: Router, private stateService: StateService, private translocoService: TranslocoService) {}

  public navigateToOrders(orderSummary: OrderSummaryResponse) {
    this.stateService.selectProject(orderSummary.projectId);

    this.stateService.selectedProject$
      .pipe(
        map((selectedProject) => {
          return [
            {
              name: this.translocoService.translateObject('orders.projects'),
              path: '/projects',
            },
            {
              name: selectedProject.name,
              path: '/projects/' + selectedProject?.id,
            },
            {
              name: this.translocoService.translateObject('orders.orders'),
              path: '/orders/orderlist',
            },
          ];
        }),
        take(1)
      )
      .subscribe((breadCrumbs) => {
        this.router.navigate(['/orders'], {
          queryParams: { orderIds: [orderSummary.id] },
          state: {
            breadCrumbs: [...breadCrumbs],
          },
        });
      });
  }
}
