import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ProjectsConfig } from '@hcworkspace/shared/projects/data-access';
import { CreateOrdersRequest } from '@hcworkspace/sxui/orders/model';
import { OrdersDataAccessConfig } from '../config/orders-data-access.config';
import { OrderService } from './order.service';

describe('OrderService', () => {
  beforeEach(() => {
    const config: OrdersDataAccessConfig = <any>{};

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [OrderService, { provide: OrdersDataAccessConfig, useFactory: () => config }],
    });
  });

  it('should be created', () => {
    const orderService = TestBed.inject(OrderService);
    expect(orderService).toBeTruthy();
  });

  describe('Create Orders', () => {
    it('should create orders', () => {
      const config = TestBed.inject(OrdersDataAccessConfig);
      config.procurementOrderURI = 'http://procurementorderuri';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(OrderService);

      const results: any[] = [];
      subject
        .createOrders(<CreateOrdersRequest>{
          bomId: 'bom-id-1',
          bomName: 'bom-name-1',
          projectId: 'project-id-1',
          projectName: 'project-name-1',
          items: [{ bomLineId: '1' }],
        })
        .subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne('http://procurementorderuri/order/createorders');
      request.flush(['1', '2']);

      expect(results[0]).toEqual(['1', '2']);

      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual('http://procurementorderuri/order/createorders');
      expect(request.request.body).toEqual(<CreateOrdersRequest>{
        bomId: 'bom-id-1',
        bomName: 'bom-name-1',
        projectId: 'project-id-1',
        projectName: 'project-name-1',
        items: [{ bomLineId: '1' }],
      });
    });
  });
});
