import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  Billing,
  CivicAddress,
  Cost,
  CreatedBy,
  CreateOrdersRequest,
  CrossReference,
  Delivery,
  Distributor,
  MantaEmailRequestModel,
  OrderLineViewModel,
  OrderStatusEnum,
  OrderViewModel,
  Pricing,
  PurchaseOrderItem,
  SyncOrderRequest,
  WorkBreakDown,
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

  const mockSyncOrderRequest = {
    number: '1',
    orderDate: '2022-01-01',
    orderStatus: 'Draft',
    glCode: '1515',
    cost: {
      subtotal: 10,
      shipping: 0,
      handling: 0,
      tax: 0,
      total: 10,
      currency: "USD"
    } as Cost,
    createdBy: {
      userId: '1234',
      name: "name",
      email: "test@gail.com"
    } as CreatedBy,
    project: {
      projectId: '1',
      name: 'TestProject',
      number: '10'
    },
    distributor: {
      distributorId: '5',
      name: 'distributorName',
      contactName: 'testContact',
      contactEmail: 'test@gmail.com',
      projectId: '1',
      invoiceNumber: '2'
    } as Distributor,
    billing: {
      paymentTerms: 'paymentTest',
      billTo: {
        address1: 'adr1',
        address2: 'adr2',
        city: 'city',
        stateProvince: 'state',
        postalCode: 'postalCode',
        country: 'country'
      } as CivicAddress
    } as Billing,
    delivery: {
      method: 'method',
      shipTo: {
        address1: 'adr1',
        address2: 'adr2',
        city: 'city',
        stateProvince: 'state',
        postalCode: 'postalCode',
        country: 'country'
      } as CivicAddress,
      dueDate: '2022-01-02',
      specialInstructions: 'specialInstruction'
    } as Delivery,
    items: [
      {
        componentName: 'componentName',
        productName: 'productName',
        productType: 'productType',
        manufacturerName: 'manufacturerName',
        quantity: 1,
        totalCost: 10,
        pricing: {
          currency: 'USD',
          unitPrice: 1,
          uom: 'M',
          uomQuantity: 1,
          uomType: '1'
        } as Pricing,
        references: [
          {
            source: 'sourceTest',
            identifier: 'identifierTest'
          }
        ] as CrossReference[],
        workBreakDown: {
          costCode: 'costCodeTest',
          phase: 'phaseTest'
        } as WorkBreakDown
      }
    ] as PurchaseOrderItem[]
  } as SyncOrderRequest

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

      const request = httpTestingController.expectOne('http://procurementorderuri/order/createorders');
      request.flush(['1', '2']);

      expect(results[0]).toEqual(['1', '2']);

      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual('http://procurementorderuri/order/createorders');
      expect(request.request.body).toEqual({
        bomId: 'bom-id-1',
        bomName: 'bom-name-1',
        projectId: 'project-id-1',
        projectName: 'project-name-1',
        items: [{ bomLineId: '1' }],
      } as CreateOrdersRequest);
    });
  });

  describe('syncOrder', () => {
    it('should sync order', () => {
      const config = TestBed.inject(OrdersDataAccessConfig);
      config.contractorIntegrationURI = 'http://contractorintegrationuri';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(OrderService);

      const results = [];
      subject.syncOrder(mockSyncOrderRequest).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne('http://contractorintegrationuri/purchaseOrders');
      request.flush('1');

      expect(results[0]).toEqual('1');

      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual('http://contractorintegrationuri/purchaseOrders');
      expect(request.request.body).toEqual(mockSyncOrderRequest);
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

      const request = httpTestingController.expectOne('http://procurementorderuri/order/1');
      request.flush(true);

      expect(results[0]).toBeTruthy();
      expect(request.request.method).toEqual('DELETE');
      expect(request.request.url).toEqual('http://procurementorderuri/order/1');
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

      const request = httpTestingController.expectOne('http://procurementorderuri/order/saveorder');
      request.flush(true);

      expect(results[0]).toBeTruthy();
      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual('http://procurementorderuri/order/saveorder');
    });
  });

  describe('Send Order', () => {
    it('should send order', () => {
      const config = TestBed.inject(OrdersDataAccessConfig);
      config.procurementOrderURI = 'http://procurementorderuri';
      const httpTestingController = TestBed.inject(HttpTestingController);

      const order = { id: '1' } as OrderViewModel;
      const emailRequest = { subject: 'testSubject' } as MantaEmailRequestModel;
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

      const request = httpTestingController.expectOne('http://procurementorderuri/order/sendorder');
      request.flush(true);

      expect(results[0]).toBeTruthy();
      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual('http://procurementorderuri/order/sendorder');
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

      const request = httpTestingController.expectOne('http://procurementorderuri/order/1');
      request.flush(mockOrder1);

      expect(results[0]).toEqual(mockOrder1);
      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual('http://procurementorderuri/order/1');
    });
  });

  describe('getOrders', () => {
    ['', '1'].forEach((projectId) => {
      it('should get orders', () => {
        const config = TestBed.inject(OrdersDataAccessConfig);
        config.procurementOrderURI = 'http://procurementorderuri';

        const httpTestingController = TestBed.inject(HttpTestingController);
        const subject = TestBed.inject(OrderService);

        const results = [];

        if(projectId === ''){
          subject.getOrders().subscribe((result) => results.push(result));
        } else {
          subject.getOrders(projectId).subscribe((result) => results.push(result));
        }

        const request = httpTestingController.expectOne(`http://procurementorderuri/order?projectId=${projectId}`);
        request.flush(mockOrderViews);

        expect(results[0]).toEqual(mockOrderViews);
        expect(request.request.method).toEqual('GET');
        expect(request.request.url).toEqual(`http://procurementorderuri/order?projectId=${projectId}`);
      });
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

      const request = httpTestingController.expectOne('http://procurementorderuri/orderline/getorderlinesbyorderid/1');
      request.flush(mockOrderLineViews);

      expect(results[0]).toEqual(mockOrderLineViews);
      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual('http://procurementorderuri/orderline/getorderlinesbyorderid/1');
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

      const request = httpTestingController.expectOne('http://procurementorderuri/orderline/calculatetotalprice');
      request.flush(123);

      expect(results[0]).toEqual(123);

      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual('http://procurementorderuri/orderline/calculatetotalprice');
      expect(request.request.body).toEqual({ unitPrice: 100, uom: 1, quantity: 2 });
    });
  });
});
