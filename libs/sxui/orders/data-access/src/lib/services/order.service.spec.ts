import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import {
  CreateOrdersRequest,
  OrderEmailRequestModel,
  OrderLineViewModel,
  OrderStatusEnum,
  OrderViewModel
} from '@hcworkspace/sxui/orders/model';
import { OrdersDataAccessConfig } from '../config/orders-data-access.config';
import { OrderService } from './order.service';

describe('OrderService', () => {
  const mockOrder1 = {
    accountNo: 'account-no-1',
    billingAddress: 'billing-address-1',
    bomName: 'bom-name-1',
    contactEmails: ['contact-email-1'],
    id: 'id-1',
    internalNotes: 'internal-notes-1',
    isDigital: false,
    isEmailToSupplier: false,
    projectName: 'project-name-1',
    purchaseOrderNo: 'purchase-order-no-1',
    requiredByDate: new Date(),
    shippingAddress: 'shipping-address-1',
    status: OrderStatusEnum.Draft,
    supplierName: 'supplier-name-1',
    totalOrderCost: 1000,
    totalOrderQuantity: 10,
  } as OrderViewModel;

  const mockOrder2 = {
    accountNo: 'account-no-2',
    billingAddress: 'billing-address-2',
    bomName: 'bom-name-2',
    contactEmails: ['contact-email-2'],
    id: 'id-2',
    internalNotes: 'internal-notes-2',
    isDigital: false,
    isEmailToSupplier: false,
    projectName: 'project-name-2',
    purchaseOrderNo: 'purchase-order-no-2',
    requiredByDate: new Date(),
    shippingAddress: 'shipping-address-2',
    status: OrderStatusEnum.Draft,
    supplierName: 'supplier-name-2',
    totalOrderCost: 1000,
    totalOrderQuantity: 10,
  } as OrderViewModel;

  const mockOrderViews = [mockOrder1, mockOrder2] as OrderViewModel[];

  const mockOrderLineViews = [
    {
      bomLineId: 'bom-line-id-1',
      catalogNumber: 'catalog-number-1',
      componentId: 'component-id-1',
      currency: 'USD',
      description: 'description-1',
      id: 'id-1',
      manufacturer: 'manufacturer-1',
      orderId: 'order-id-1',
      quantity: 10,
      size: 'size-1',
      totalPrice: 100,
      unitPrice: 10,
      uom: 1,
    },
  ] as OrderLineViewModel[];

  const defaultVersion = "v1";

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

      const request = httpTestingController.expectOne(`http://procurementorderuri/${defaultVersion}/order/createorders`);
      request.flush(['1', '2']);

      expect(results[0]).toEqual(['1', '2']);

      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual(`http://procurementorderuri/${defaultVersion}/order/createorders`);
      expect(request.request.body).toEqual({
        bomId: 'bom-id-1',
        bomName: 'bom-name-1',
        projectId: 'project-id-1',
        projectName: 'project-name-1',
        items: [{ bomLineId: '1' }],
      } as CreateOrdersRequest);
    });
  });

  describe('deleteOrder', () => {
    it('should delete order', () => {
      const config = TestBed.inject(OrdersDataAccessConfig);
      config.procurementOrderURI = 'http://procurementorderuri';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(OrderService);

      const results = [];
      subject.deleteOrder('1').subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(`http://procurementorderuri/${defaultVersion}/order/1`);
      request.flush(true);

      expect(results[0]).toBeTruthy();
      expect(request.request.method).toEqual('DELETE');
      expect(request.request.url).toEqual(`http://procurementorderuri/${defaultVersion}/order/1`);
    });
  });

  describe('Save Order', () => {
    it('should save order', () => {
      const config = TestBed.inject(OrdersDataAccessConfig);
      config.procurementOrderURI = 'http://procurementorderuri';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(OrderService);

      const results = [];
      subject
        .saveOrder({ id: '1' } as OrderViewModel, [{ id: '1' }] as OrderLineViewModel[])
        .subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(`http://procurementorderuri/${defaultVersion}/order/saveorder`);
      request.flush(true);

      expect(results[0]).toBeTruthy();
      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual(`http://procurementorderuri/${defaultVersion}/order/saveorder`);
    });
  });

  describe('Send Order', () => {
    it('should send order', () => {
      const config = TestBed.inject(OrdersDataAccessConfig);
      config.procurementOrderURI = 'http://procurementorderuri';
      const httpTestingController = TestBed.inject(HttpTestingController);

      const order = { id: '1' } as OrderViewModel;
      const emailRequest = { subject: 'testSubject' } as OrderEmailRequestModel;
      const orderLines = [
        {
          id: '1',
        },
        {
          id: '2',
          isDeleted: true,
        },
      ] as OrderLineViewModel[];

      const subject = TestBed.inject(OrderService);
      const results = [];
      subject
        .sendOrder(order, orderLines, emailRequest)
        .subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(`http://procurementorderuri/${defaultVersion}/order/sendorder`);
      request.flush(true);

      expect(results[0]).toBeTruthy();
      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual(`http://procurementorderuri/${defaultVersion}/order/sendorder`);
    });
  });

  describe('Send Digital Order', () => {
    it('should return observable of true', fakeAsync(() => {
      const order = { id: '1' } as OrderViewModel;
      const orderLines = [
        {
          id: '1',
        },
        {
          id: '2',
          isDeleted: true,
        },
      ] as OrderLineViewModel[];

      const subject = TestBed.inject(OrderService);
      const results = [];
      subject
        .sendDigitalOrder(order, orderLines)
        .subscribe((result) => results.push(result));
      tick(50);

      expect(results[0]).toBeTruthy();
    }));
  });

  describe('getOrderById', () => {
    it('should get order by id', () => {
      const config = TestBed.inject(OrdersDataAccessConfig);
      config.procurementOrderURI = 'http://procurementorderuri';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(OrderService);

      const results = [];
      subject.getOrderById('1').subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(`http://procurementorderuri/${defaultVersion}/order/1`);
      request.flush(mockOrder1);

      expect(results[0]).toEqual(mockOrder1);
      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual(`http://procurementorderuri/${defaultVersion}/order/1`);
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

        const request = httpTestingController.expectOne(`http://procurementorderuri/v2/orders/summaries?pageNumber=${event.pageNumber}&pageSize=${event.pageSize}&projectId=${event.projectId}`);
        request.flush(mockOrderViews);

        expect(results[0]).toEqual(mockOrderViews);
        expect(request.request.method).toEqual('GET');
        expect(request.request.url).toEqual(`http://procurementorderuri/v2/orders/summaries?pageNumber=${event.pageNumber}&pageSize=${event.pageSize}&projectId=${event.projectId}`);
      });
    });

    it('should get orderSummaries with default pageSize and pageNumber', () => {
      const config = TestBed.inject(OrdersDataAccessConfig);
      config.procurementOrderURI = 'http://procurementorderuri';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(OrderService);

      const results = [];

      subject.getOrderSummaries().subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(`http://procurementorderuri/v2/orders/summaries?pageNumber=1&pageSize=100&projectId=`);
      request.flush(mockOrderViews);

      expect(results[0]).toEqual(mockOrderViews);
      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual(`http://procurementorderuri/v2/orders/summaries?pageNumber=1&pageSize=100&projectId=`);
    });
  });

  describe('getOrderLinesByOrderId', () => {
    it('should get order lines by order id', () => {
      const orderLineViews = [
        {
          bomLineId: 'bom-line-id-1',
          catalogNumber: 'catalog-number-1',
          componentId: 'component-id-1',
          currency: 'USD',
          description: 'description-1',
          id: 'id-1',
          manufacturer: 'manufacturer-1',
          orderId: 'order-id-1',
          quantity: 10,
          size: 'size-1',
          totalPrice: 100,
          unitPrice: 10,
          uom: 1,
        },
      ] as OrderLineViewModel[];
      const config = TestBed.inject(OrdersDataAccessConfig);
      config.procurementOrderURI = 'http://procurementorderuri';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(OrderService);

      const results = [];
      subject.getOrderLinesByOrderId('1').subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(`http://procurementorderuri/${defaultVersion}/orderline/getorderlinesbyorderid/1`);
      request.flush(mockOrderLineViews);

      expect(results[0]).toEqual(mockOrderLineViews);
      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual(`http://procurementorderuri/${defaultVersion}/orderline/getorderlinesbyorderid/1`);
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
