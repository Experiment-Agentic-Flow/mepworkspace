import { SyncOrderService } from './sync-order.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { OrdersDataAccessConfig } from "../config/orders-data-access.config";
import { OrderResponse, OrderStatusEnum, OrderLineResponse, ErpSync } from '@hcworkspace/sxui/orders/model';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CivicAddress } from '@hcworkspace/shared/user-interface/mep-civic-address';

describe('SyncOrderService', () => {
  let mockAddress: CivicAddress;
  let mockErpSync: ErpSync;
  let mockOrder: OrderResponse;
  let mockOrderLineViews: OrderLineResponse[];
  let mockSessionToken: SessionToken;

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

    mockOrder = {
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

    mockOrderLineViews = [
      {
        bomLineId: 'bom-line-id-1',
        catalogNumber: 'catalog-number-1',
        componentId: 'component-id-1',
        componentName: 'description-1',
        id: 'id-1',
        manufacturerName: 'manufacturer-1',
        orderId: 'order-id-1',
        size: 'size-1',
        requestPricing: {
          currency: 'USD',
          unitPrice: 10,
          uomQuantity: 1,
          quantity: 10,
          totalPrice: 100
        }
      },
      {
        bomLineId: 'bom-line-id-1',
        catalogNumber: 'catalog-number-1',
        componentId: 'component-id-1',
        componentName: 'description-1',
        id: 'id-1',
        manufacturerName: 'manufacturer-1',
        orderId: 'order-id-1',
        size: 'size-1',
        requestPricing: {
          currency: 'USD',
          unitPrice: 10,
          uomQuantity: 100,
          quantity: 10,
           totalPrice: 100
        }
      },
      {
        bomLineId: 'bom-line-id-1',
        catalogNumber: 'catalog-number-1',
        componentId: 'component-id-1',
        componentName: 'description-1',
        id: 'id-1',
        manufacturerName: 'manufacturer-1',
        orderId: 'order-id-1',
        size: 'size-1',
        requestPricing: {
          currency: 'USD',
          unitPrice: 10,
          uomQuantity: 1000,
          quantity: 10,
          totalPrice: 100
        }
      },
    ] as OrderLineResponse[];

    mockSessionToken = {
      uuid: 'uuid-test',
      name: 'name-test',
      email: 'email-test'
    } as SessionToken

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
    [new Date(), null].forEach((requiredByDate) => {
      it('should sync order', () => {
        const config = TestBed.inject(OrdersDataAccessConfig);
        config.contractorIntegrationURI = 'http://contractorintegrationuri';

        const httpTestingController = TestBed.inject(HttpTestingController);
        const subject = TestBed.inject(SyncOrderService);
        const results = [];

        mockOrder.requiredByDate = requiredByDate;
        mockOrder.contactEmails = ['contact-email-1'];
        mockOrder.delivery = mockAddress;
        subject.syncOrder(mockOrder, mockOrderLineViews, mockSessionToken).subscribe((result) => results.push(result));

        const request = httpTestingController.expectOne('http://contractorintegrationuri/purchaseOrders');
        request.flush(mockOrder.id);

        expect(results[0]).toEqual(mockOrder.id);
        expect(request.request.method).toEqual('POST');
        expect(request.request.url).toEqual('http://contractorintegrationuri/purchaseOrders');
      });
    });

    it('should sync order when delivery and contactEmails are null', () => {
      const config = TestBed.inject(OrdersDataAccessConfig);
      config.contractorIntegrationURI = 'http://contractorintegrationuri';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(SyncOrderService);
      const results = [];

      mockOrder.delivery = {
        address1: null,
        address2: null,
        city: null,
        country: null,
        postalCode: null,
        stateProvince: null
      };
      mockOrder.contactEmails = null;

      subject.syncOrder(mockOrder, mockOrderLineViews, mockSessionToken).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne('http://contractorintegrationuri/purchaseOrders');
      request.flush(mockOrder.id);

      expect(results[0]).toEqual(mockOrder.id);
      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual('http://contractorintegrationuri/purchaseOrders');
    });
  });
});
