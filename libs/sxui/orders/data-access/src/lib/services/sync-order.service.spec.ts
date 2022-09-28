import { SyncOrderService } from './sync-order.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { OrdersDataAccessConfig } from "../config/orders-data-access.config";
import { Billing, CivicAddress, Cost, CreatedBy, CrossReference, Delivery, Distributor, OrderLineViewModel, OrderStatusEnum, OrderViewModel, Pricing, PurchaseOrderItem, SyncOrder, WorkBreakDown } from '@hcworkspace/sxui/orders/model';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

describe('SyncOrderService', () => {

  const mockOrder = {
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
      uom: 100,
    },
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
      uom: 1000,
    },
  ] as OrderLineViewModel[];

  const mockSessionToken = {
    uuid: 'uuid-test',
    name: 'name-test',
    email: 'email-test'
  } as SessionToken

  beforeEach(() => {
    const config: OrdersDataAccessConfig = <any>{};

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [SyncOrderService, { provide:  OrdersDataAccessConfig, useFactory: () => config }]
    });
  });

  it('should be created', () => {
    const syncOrderService = TestBed.inject(SyncOrderService);
    expect(syncOrderService).toBeTruthy();
  });

  describe('syncOrder', () => {
    it('should sync order', () => {
      const config = TestBed.inject(OrdersDataAccessConfig);
      config.contractorIntegrationURI = 'http://contractorintegrationuri';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(SyncOrderService);

      const results = [];
      subject.syncOrder(mockOrder, mockOrderLineViews, mockSessionToken).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne('http://contractorintegrationuri/purchaseOrders');
      request.flush('1');

      expect(results[0]).toEqual('1');
      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual('http://contractorintegrationuri/purchaseOrders');
    });
  });
});
