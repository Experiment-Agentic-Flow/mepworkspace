import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import {
  CivicAddress,
  CreateOrdersRequest,
  ErpSync,
  OrderEmailRequestModel,
  OrderLineResponse,
  OrderResponse,
  OrderStatusEnum,
  ProgressStatusEnum,
  ResolutionEnum,
} from '@hcworkspace/sxui/orders/model';
import { OrdersDataAccessConfig } from '../config/orders-data-access.config';
import { OrderService } from './order.service';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';

describe('OrderService', () => {
  let mockAddress: CivicAddress;
  let mockErpSync: ErpSync;
  let mockOrder1, mockOrder2: OrderResponse;
  let mockOrderViews: OrderResponse[];
  let mockOrderLine: OrderLineResponse;

  const defaultVersion = "v1";
  const secondVersion = "v2";

  beforeEach(() => {
    mockAddress = {
      address1: 'address-1-test',
      address2: 'address-2-test',
      city: 'city-test',
      country: 'country-test',
      stateProvince: 'state-test',
      postalCode: 'postal-code-test'
    } as CivicAddress;

    mockErpSync = {
      glCode: 'gl-code',
      vendorCode: 'vendor-code',
      erpJobCode: 'erp-job-code'
    } as ErpSync

    mockOrder1 = {
      accountNumber: 'account-no-1',
      billing: mockAddress,
      bomName: 'bom-name-1',
      contactEmails: ['contact-email-1'],
      id: 'id-1',
      internalNotes: 'internal-notes-1',
      isDigital: false,
      isEmailToSupplier: false,
      projectName: 'project-name-1',
      number: 'purchase-order-no-1',
      requiredByDate: new Date(),
      delivery: mockAddress,
      status: { value: OrderStatusEnum.Draft },
      supplierName: 'supplier-name-1',
      totalCost: 1000,
      totalQuantity: 10,
      erpSync: mockErpSync
    } as OrderResponse;

    mockOrder2 = {
      accountNumber: 'account-no-2',
      billing: mockAddress,
      bomName: 'bom-name-2',
      contactEmails: ['contact-email-2'],
      id: 'id-2',
      internalNotes: 'internal-notes-2',
      isDigital: false,
      isEmailToSupplier: false,
      projectName: 'project-name-2',
      number: 'purchase-order-no-2',
      requiredByDate: new Date(),
      delivery: mockAddress,
      status: { value: OrderStatusEnum.Draft },
      supplierName: 'supplier-name-2',
      totalCost: 1000,
      totalQuantity: 10,
      erpSync: new ErpSync()
    } as OrderResponse;

    mockOrderViews = [mockOrder1, mockOrder2] as OrderResponse[];

    mockOrderLine = {
      bomLineId: 'bom-line-id-1',
      catalogNumber: 'catalog-number-1',
      componentId: 'component-id-1',
      componentName: 'component-name-1',
      id: 'id-1',
      manufacturerName: 'manufacturer-name-1',
      orderId: 'order-id-1',
      size: 'size-1',
      resolution: ResolutionEnum.Accepted,
      requestPricing: {
        currency: 'USD',
        unitPrice: 10,
        uomQuantity: 1,
        quantity: 10,
        totalPrice: 100
      }
    } as OrderLineResponse;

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

      const results = [];
      subject
        .createOrders({
          bomId: 'bom-id-1',
          bomName: 'bom-name-1',
          projectId: 'project-id-1',
          projectName: 'project-name-1',
          items: [{ bomLineId: '1' }],
        } as CreateOrdersRequest)
        .subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(`http://procurementorderuri/v2/orders`);
      request.flush(['1', '2']);

      expect(results[0]).toEqual(['1', '2']);

      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual(`http://procurementorderuri/v2/orders`);
      expect(request.request.body).toEqual({
        bomId: 'bom-id-1',
        bomName: 'bom-name-1',
        projectId: 'project-id-1',
        projectName: 'project-name-1',
        items: [{ bomLineId: '1' }],
      } as CreateOrdersRequest);
    });
  });

  describe('Delete Order', () => {
    it('should delete order', () => {
      const config = TestBed.inject(OrdersDataAccessConfig);
      config.procurementOrderURI = 'http://procurementorderuri';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(OrderService);

      const results = [];
      subject.deleteOrder('1').subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(`http://procurementorderuri/${secondVersion}/orders/1`);
      request.flush(true);

      expect(results[0]).toBeTruthy();
      expect(request.request.method).toEqual('DELETE');
      expect(request.request.url).toEqual(`http://procurementorderuri/${secondVersion}/orders/1`);
    });
  });

  describe('Delete Order Line', () => {
    it('should delete order line', () => {
      const config = TestBed.inject(OrdersDataAccessConfig);
      config.procurementOrderURI = 'http://procurementorderuri';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(OrderService);

      const results = [];
      subject.deleteOrderLine('1').subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(`http://procurementorderuri/${secondVersion}/orderLines/1`);
      request.flush(true);

      expect(results[0]).toBeTruthy();
      expect(request.request.method).toEqual('DELETE');
      expect(request.request.url).toEqual(`http://procurementorderuri/${secondVersion}/orderLines/1`);
    });
  });

  describe('Update Order', () => {
    [
      { status: undefined },
      { status: ProgressStatusEnum.InProgress }
    ].forEach((event) => {
      it('should update order', () => {
        const config = TestBed.inject(OrdersDataAccessConfig);
        config.procurementOrderURI = 'http://procurementorderuri';

        const httpTestingController = TestBed.inject(HttpTestingController);
        const subject = TestBed.inject(OrderService);

        const results = [];
        mockOrder2.requiredByDate = new Date();
        mockOrder2.delivery = mockAddress;
        mockOrder2.billing = mockAddress;
        mockOrder2.erpSync = {
          status: { value: event.status },
          syncDateTime: new Date()
        } as ErpSync,
        subject
          .updateOrder(mockOrder2)
          .subscribe((result) => results.push(result));

        const request = httpTestingController.expectOne(`http://procurementorderuri/${secondVersion}/orders/${mockOrder2.id}`);
        request.flush(true);

        expect(results[0]).toBeTruthy();
        expect(request.request.method).toEqual('PUT');
        expect(request.request.url).toEqual(`http://procurementorderuri/${secondVersion}/orders/${mockOrder2.id}`);
      });
    });

    it('should update partial order', () => {
      const config = TestBed.inject(OrdersDataAccessConfig);
      config.procurementOrderURI = 'http://procurementorderuri';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(OrderService);

      const results = [];
      Object.keys(mockOrder2.billing).forEach(key => {
        mockOrder2.billing[key as keyof CivicAddress] = null;
      });

      Object.keys(mockOrder2.delivery).forEach(key => {
        mockOrder2.delivery[key as keyof CivicAddress] = null;
      });

      mockOrder2.requiredByDate = undefined;
      mockOrder2.erpSync.status = {
        value: ProgressStatusEnum.Pending
      }

      subject
        .updateOrder(mockOrder2)
        .subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(`http://procurementorderuri/${secondVersion}/orders/${mockOrder2.id}`);
      request.flush(true);

      expect(results[0]).toBeTruthy();
      expect(request.request.method).toEqual('PUT');
      expect(request.request.url).toEqual(`http://procurementorderuri/${secondVersion}/orders/${mockOrder2.id}`);
    });
  });

  describe('Update Order Line', () => {
    it('should update order line', () => {
      const config = TestBed.inject(OrdersDataAccessConfig);
      config.procurementOrderURI = 'http://procurementorderuri';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(OrderService);

      const results = [];
      subject
        .updateOrderLine(mockOrder1.id, { items: [mockOrderLine] } as Paginated<OrderLineResponse>)
        .subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(`http://procurementorderuri/${secondVersion}/orderLines`);
      request.flush(true);

      expect(results[0]).toBeTruthy();
      expect(request.request.method).toEqual('PUT');
      expect(request.request.url).toEqual(`http://procurementorderuri/${secondVersion}/orderLines`);
    });
  });

  describe('Send Order', () => {
    it('should send order', () => {
      const config = TestBed.inject(OrdersDataAccessConfig);
      config.procurementOrderURI = 'http://procurementorderuri';
      const httpTestingController = TestBed.inject(HttpTestingController);

      const emailRequest = { subject: 'testSubject' } as OrderEmailRequestModel;

      const subject = TestBed.inject(OrderService);
      const results = [];
      subject
        .sendOrder(mockOrder1,  [mockOrderLine] as OrderLineResponse[], emailRequest)
        .subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(`http://procurementorderuri/${defaultVersion}/order/sendorder`);
      request.flush(true);

      expect(results[0]).toBeTruthy();
      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual(`http://procurementorderuri/${defaultVersion}/order/sendorder`);
    });
  });

  describe('getOrderById', () => {
    it('should get order by id', () => {
      const config = TestBed.inject(OrdersDataAccessConfig);
      config.procurementOrderURI = 'http://procurementorderuri';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(OrderService);

      const results = [];
      subject.getOrderById('1').subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(`http://procurementorderuri/${secondVersion}/orders/1`);
      request.flush(mockOrder1);

      expect(results[0]).toEqual(mockOrder1);
      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual(`http://procurementorderuri/${secondVersion}/orders/1`);
    });
  });

  describe('getOrderSummaries', () => {
    [
      { projectId: '', pageNumber: 2, pageSize: 20 },
      { projectId: '1', pageNumber: 1, pageSize: 30 },
    ].forEach((event) => {
      it('should get orderSummaries with provided pageSize and pageNumber', () => {
        const config = TestBed.inject(OrdersDataAccessConfig);
        config.procurementOrderURI = 'http://procurementorderuri';

        const httpTestingController = TestBed.inject(HttpTestingController);
        const subject = TestBed.inject(OrderService);

        const results = [];

        if(event.projectId === ''){
          subject.getOrderSummaries(event.pageNumber, event.pageSize).subscribe((result) => results.push(result));
        } else {
          subject.getOrderSummaries(event.pageNumber, event.pageSize, event.projectId).subscribe((result) => results.push(result));
        }

        const request = httpTestingController.expectOne(`http://procurementorderuri/v2/orders/summaries?PageNumber=${event.pageNumber}&PageSize=${event.pageSize}&ProjectId=${event.projectId}`);
        request.flush(mockOrderViews);

        expect(results[0]).toEqual(mockOrderViews);
        expect(request.request.method).toEqual('GET');
        expect(request.request.url).toEqual(`http://procurementorderuri/v2/orders/summaries?PageNumber=${event.pageNumber}&PageSize=${event.pageSize}&ProjectId=${event.projectId}`);
      });
    });

    it('should get orderSummaries with default pageSize and pageNumber', () => {
      const config = TestBed.inject(OrdersDataAccessConfig);
      config.procurementOrderURI = 'http://procurementorderuri';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(OrderService);

      const results = [];

      subject.getOrderSummaries().subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(`http://procurementorderuri/v2/orders/summaries?PageNumber=1&PageSize=100&ProjectId=`);
      request.flush(mockOrderViews);

      expect(results[0]).toEqual(mockOrderViews);
      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual(`http://procurementorderuri/v2/orders/summaries?PageNumber=1&PageSize=100&ProjectId=`);
    });
  });

  describe('getOrderLinesByOrderId', () => {
    it('should get order lines by order id', () => {
      const config = TestBed.inject(OrdersDataAccessConfig);
      config.procurementOrderURI = 'http://procurementorderuri';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(OrderService);

      const results = [];
      subject.getOrderLinesByOrderId('1', 1, 10,).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(`http://procurementorderuri/${secondVersion}/orderLines?PageNumber=1&PageSize=10&OrderId=1`);
      request.flush(mockOrderLine);

      expect(results[0]).toEqual(mockOrderLine);
      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual(`http://procurementorderuri/${secondVersion}/orderLines?PageNumber=1&PageSize=10&OrderId=1`);
    });

    it('should get order lines by order id with default pageSize and pageNumber', () => {
      const config = TestBed.inject(OrdersDataAccessConfig);
      config.procurementOrderURI = 'http://procurementorderuri';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(OrderService);

      const results = [];

      subject.getOrderLinesByOrderId('1').subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(`http://procurementorderuri/${secondVersion}/orderLines?PageNumber=1&PageSize=100&OrderId=1`);
      request.flush(mockOrderViews);

      expect(results[0]).toEqual(mockOrderViews);
      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual(`http://procurementorderuri/${secondVersion}/orderLines?PageNumber=1&PageSize=100&OrderId=1`);
    });
  });

  describe('calculateOrderLineTotalPrice', () => {
    it('should recalculate total price', () => {
      const config = TestBed.inject(OrdersDataAccessConfig);
      config.procurementOrderURI = 'http://procurementorderuri';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(OrderService);

      const results = [];
      subject.calculateOrderLineTotalPrice(100, 1, 2).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(`http://procurementorderuri/${defaultVersion}/orderline/calculatetotalprice`);
      request.flush(123);

      expect(results[0]).toEqual(123);

      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual(`http://procurementorderuri/${defaultVersion}/orderline/calculatetotalprice`);
      expect(request.request.body).toEqual({ unitPrice: 100, uom: 1, quantity: 2 });
    });
  });
});
