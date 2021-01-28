import { TestBed } from '@angular/core/testing';
import { PurchaseOrdersConfig } from '../config/purchase-orders.config';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { PurchaseOrdersService } from './purchase-orders.service';
import { PurchaseOrder } from '../models/purchase-order';

describe('PurchaseOrdersService', () => {
  const config: PurchaseOrdersConfig = <any>{};
  const uri = 'http://purchaseOrdersUri';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PurchaseOrdersService, { provide: PurchaseOrdersConfig, useFactory: () => config }],
    });
    config.purchaseOrdersURI = uri;
  });

  it('should be created', () => {
    const purchaseOrdersService: PurchaseOrdersService = TestBed.inject(PurchaseOrdersService);
    expect(purchaseOrdersService).toBeTruthy();
  });

  describe('get purchase orders', () => {
    it('should return an Observable<PurchaseOrder>', () => {
      const puchaseOrders: PurchaseOrder[] = [
        {
          id: '111',
          PONumber: '1234',
          Status: 'Draft',
          Supplier: 'Supplier 1',
          Description: 'Description of the Purchase Order 1',
          DateRequired: new Date('2021-01-25T06:28:18.000Z'),
          CreationDate: new Date('2021-01-25T08:28:18.000Z'),
        },
        {
          id: '222',
          PONumber: '5678',
          Status: 'Draft',
          Supplier: 'Supplier 2',
          Description: 'Description of the Purchase Order 2',
          DateRequired: new Date('2021-01-25T06:28:18.000Z'),
          CreationDate: new Date('2021-01-25T08:28:18.000Z'),
        },
      ];
      const purchaseOrdersService: PurchaseOrdersService = TestBed.inject(PurchaseOrdersService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let emits = [];
      purchaseOrdersService.getPurchaseOrders().subscribe((data) => {
        emits = data;
      });

      const request = httpTestingController.expectOne(uri);
      request.flush(puchaseOrders);

      httpTestingController.verify();
      expect(emits.length).toBe(2);
      expect(emits).toEqual(puchaseOrders);
    });

    it('should be a GET call to purchase orders uri with "No-Toast-On-Error" in headers', () => {
      const purchaseOrdersService: PurchaseOrdersService = TestBed.inject(PurchaseOrdersService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      purchaseOrdersService.getPurchaseOrders().subscribe();

      const request = httpTestingController.expectOne(uri);

      httpTestingController.verify();
      expect(request.request.method).toEqual('GET');
      expect(request.request.headers.get('No-Toast-On-Error')).toEqual('true');
    });

    it('should receive an error on getting purchase orders', () => {
      const purchaseOrdersService: PurchaseOrdersService = TestBed.inject(PurchaseOrdersService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const errors = [];
      purchaseOrdersService.getPurchaseOrders().subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const request = httpTestingController.expectOne(uri);
      const message = 'Server Error';
      const code = 401;
      request.flush(null, { status: code, statusText: message });

      httpTestingController.verify();

      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual(uri);
      expect(errors.length).toEqual(1);
      expect(errors[0].status).toEqual(code);
      expect(errors[0].statusText).toEqual(message);
    });
  });
});
