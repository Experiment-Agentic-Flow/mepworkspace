import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { Component, OnInit } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  templateUrl: './my-quotes-and-orders.component.html',
  styleUrls: ['./my-quotes-and-orders.component.scss'],
  standalone: false,
})
export class MyQuotesAndOrdersComponent implements OnInit {
  constructor(
    private ordersFacade: OrdersFacade,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.ordersFacade.setOrdersBreadcrumbs([
      {
        id: 'myQuotesAndOrders',
        name: this.translocoService.translate('orders.myQuotesAndOrders'),
        path: '/orders/myquotesandorders',
      },
    ]);
  }
}
