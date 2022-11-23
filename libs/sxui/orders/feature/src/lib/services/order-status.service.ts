import { Injectable } from '@angular/core';
import { OrderStatusEnum } from '@hcworkspace/sxui/orders/model';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root',
})
export class OrderStatusService {
  constructor(private translocoService: TranslocoService) {}

  getOrderStatuses(isDigital: boolean) {
    const orderStatuses = [
      {
        key: OrderStatusEnum.Draft,
        translation: this.translocoService.translateObject('orders.orderStatuses.draft'),
      },
      {
        key: OrderStatusEnum.Submitted,
        translation: this.translocoService.translateObject('orders.orderStatuses.submitted'),
      },
      {
        key: OrderStatusEnum.Ordered,
        translation: this.translocoService.translateObject('orders.orderStatuses.ordered'),
      },
      {
        key: OrderStatusEnum.Declined,
        translation: this.translocoService.translateObject('orders.orderStatuses.declined'),
      },
    ];

    if (isDigital) {
      orderStatuses.push(
        {
          key: OrderStatusEnum.ChangesPending,
          translation: this.translocoService.translateObject('orders.orderStatuses.changesPending'),
        },
        {
          key: OrderStatusEnum.Resubmitted,
          translation: this.translocoService.translateObject('orders.orderStatuses.resubmitted'),
        }
      );
    }

    return orderStatuses;
  }
}
