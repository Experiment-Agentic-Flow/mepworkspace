import { StateService } from '../../../application-services/state.service';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { map, take } from 'rxjs/operators';
import { TranslocoService } from '@jsverse/transloco';
import { OrderSummaryResponse } from '@hcworkspace/sxui/orders/model';

@Component({
  selector: 'mep-purchase-order-cell-template',
  template: `
    <div
      #purchaseOrderElement
      *dxTemplate="let cell of 'purchaseOrderTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <a href="javascript:;" (click)="navigateToOrders(cell.data)">{{ cell.data.number }}</a>
    </div>
  `,
  styles: [
    `
      .multiline {
        max-width: 200px;
        white-space: normal;
        word-wrap: break-word;
      }
    `,
  ],
  standalone: false,
})
export class PurchaseOrderCellTemplateComponent {
  private currentRoute: string;
  constructor(
    private router: Router,
    private stateService: StateService,
    private translocoService: TranslocoService
  ) {
    this.currentRoute = this.router.url;
  }

  public navigateToOrders(orderSummary: OrderSummaryResponse) {
    this.stateService.selectProject(orderSummary.projectId);
    this.stateService.selectedProject$
      .pipe(
        map((selectedProject) => {
          switch (this.currentRoute) {
            case '/orders/myquotesandorders':
              return [
                {
                  name: this.translocoService.translateObject('orders.myQuotesAndOrders'),
                  path: '/orders/myquotesandorders',
                },
              ];

            case '/orders/quoteandorderlist':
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
                  name: this.translocoService.translateObject('orders.quotesAndOrders'),
                  path: '/orders/quoteandorderlist',
                },
              ];

            default:
              return [
                {
                  name: this.translocoService.translateObject('orders.projects'),
                  path: '/projects',
                },
                {
                  name: selectedProject.name,
                  path: '/projects/' + selectedProject?.id,
                },
              ];
          }
        }),
        take(1)
      )
      .subscribe((breadCrumbs) => {
        const previousRoute = { route: this.currentRoute };
        sessionStorage.setItem('previousRoute', JSON.stringify(previousRoute));
        this.router.navigate(['/orders'], {
          queryParams: { ids: [orderSummary.id] },
          state: {
            breadCrumbs: [...breadCrumbs],
          },
        });
      });
  }
}
