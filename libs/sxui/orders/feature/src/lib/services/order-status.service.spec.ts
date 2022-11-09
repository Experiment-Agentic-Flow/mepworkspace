import { TestBed } from '@angular/core/testing';
import { OrderStatusEnum } from '@hcworkspace/sxui/orders/model';
import { TranslocoService } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { OrderStatusService } from './order-status.service';

describe('OrderStatusService', () => {
  const translocoServiceStub = MockService(TranslocoService, <any>{
    translateObject(key) {
      let translation;
      switch (key) {
        case 'orders.orderStatuses.draft':
          translation = 'Draft';
          break;
        case 'orders.orderStatuses.submitted':
          translation = 'Submitted';
          break;
        case 'orders.orderStatuses.ordered':
          translation = 'Ordered';
          break;
        case 'orders.orderStatuses.declined':
          translation = 'Declined';
          break;
        case 'orders.orderStatuses.changesPending':
          translation = 'ChangesPending';
          break;
        case 'orders.orderStatuses.resubmitted':
          translation = 'Resubmitted';
          break;
      }

      return translation;
    },
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [OrderStatusService, { provide: TranslocoService, useFactory: () => translocoServiceStub }],
    });
  });

  it('should get manual order statuses translated', () => {
    const orderStatusService = TestBed.inject(OrderStatusService);
    const isDigitalOrder = false;

    const orderStatuses = orderStatusService.getOrderStatuses(isDigitalOrder);

    expect(orderStatuses).toEqual([
      { key: OrderStatusEnum.Draft, translation: 'Draft' },
      { key: OrderStatusEnum.Submitted, translation: 'Submitted' },
      { key: OrderStatusEnum.Ordered, translation: 'Ordered' },
      { key: OrderStatusEnum.Declined, translation: 'Declined' },
    ]);
  });

  it('should get digital order statuses translated', () => {
    const orderStatusService = TestBed.inject(OrderStatusService);
    const isDigitalOrder = true;

    const orderStatuses = orderStatusService.getOrderStatuses(isDigitalOrder);

    expect(orderStatuses).toEqual([
      { key: OrderStatusEnum.Draft, translation: 'Draft' },
      { key: OrderStatusEnum.Submitted, translation: 'Submitted' },
      { key: OrderStatusEnum.Ordered, translation: 'Ordered' },
      { key: OrderStatusEnum.Declined, translation: 'Declined' },
      { key: OrderStatusEnum.ChangesPending, translation: 'ChangesPending' },
      { key: OrderStatusEnum.Resubmitted, translation: 'Resubmitted' },
    ]);
  });
});
