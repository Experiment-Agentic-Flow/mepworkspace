import { TestBed } from '@angular/core/testing';
import { PurchaseOrdersConfig } from '../config/purchase-orders.config';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { PurchaseOrdersService } from './purchase-orders.service';
import { PurchaseOrder } from '@hcworkspace/data-models/estimate-models';
import { HttpResponse } from '@angular/common/http';
import { Contact } from '@hcworkspace/shared/contacts/data-access';
import { Site } from '@hcworkspace/shared/sites/data-access';

describe('PurchaseOrdersService', () => {
  const config: PurchaseOrdersConfig = <any>{};
  const uri = 'http://purchaseOrdersUri';

  const contactMock: Contact = {
    id: '1',
    firstName: 'Alin',
    lastName: 'Mihai',
    email: 'alin.mihai@yahoo.com',
    phoneNumber: '88725493618',
    company: 'dev-rot',
    addressLine1: 'Test Address',
    addressLine2: '',
    city: 'City Test',
    stateProvince: '',
    postalCode: '8726',
    country: 'Country',
  };

  const siteMock: Site = {
    id: '123',
    name: '',
    addressLine1: 'testAddress1',
    addressLine2: 'testAddress2',
    city: 'testCity',
    stateProvince: 'testStateprovince',
    postalCode: 'testPostalCode',
    country: 'testCountry',
  };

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
          poNumber: '1234',
          status: 'draft',
          supplier: 'Supplier 1',
          description: 'Description of the Purchase Order 1',
          dateRequired: new Date('2021-01-25T06:28:18.000Z'),
          creationDate: new Date('2021-01-25T08:28:18.000Z'),
          internalNotes: 'Notes',
          externalNotes: 'External Notes',
          contact: contactMock,
          site: siteMock
        },
        {
          id: '222',
          poNumber: '5678',
          status: 'draft',
          supplier: 'Supplier 2',
          description: 'Description of the Purchase Order 2',
          dateRequired: new Date('2021-01-25T06:28:18.000Z'),
          creationDate: new Date('2021-01-25T08:28:18.000Z'),
          internalNotes: 'Notes',
          externalNotes: 'External Notes',
          contact: contactMock,
          site: siteMock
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

  describe('savePurchaseOrder()', () => {
    it('should return an Observable<PurchaseOrder>', () => {
      const purchaseOrder: PurchaseOrder = {
        id: '111',
        poNumber: '1234',
        status: 'draft',
        supplier: 'Supplier 1',
        description: 'Description of the Purchase Order 1',
        dateRequired: new Date('2021-01-25T06:28:18.000Z'),
        creationDate: new Date('2021-01-25T08:28:18.000Z'),
        internalNotes: 'Notes',
        externalNotes: 'External Notes',
        contact: contactMock,
        site: siteMock
      };
      const purchaseOrdersService: PurchaseOrdersService = TestBed.inject(PurchaseOrdersService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let receivedPurchaseOrder;
      purchaseOrdersService.savePurchaseOrder(purchaseOrder).subscribe((data) => (receivedPurchaseOrder = data));

      const savePurchaseOrderRequest = httpTestingController.expectOne(uri);
      savePurchaseOrderRequest.flush(purchaseOrder);
      expect(receivedPurchaseOrder).toEqual(purchaseOrder);
      httpTestingController.verify();
    });

    it('should be a PUT call to purchase orders save uri with "No-Toast-On-Error" in headers', () => {
      const purchaseOrder: PurchaseOrder = {
        id: '111',
        poNumber: '1234',
        status: 'draft',
        supplier: 'Supplier 1',
        description: 'Description of the Purchase Order 1',
        dateRequired: new Date('2021-01-25T06:28:18.000Z'),
        creationDate: new Date('2021-01-25T08:28:18.000Z'),
        internalNotes: 'Notes',
        externalNotes: 'External Notes',
        contact: contactMock,
        site: siteMock
      };
      const purchaseOrdersService: PurchaseOrdersService = TestBed.inject(PurchaseOrdersService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      purchaseOrdersService.savePurchaseOrder(purchaseOrder).subscribe();

      const savePurchaseOrderRequest = httpTestingController.expectOne(uri);
      expect(savePurchaseOrderRequest.request.method).toEqual('PUT');
      expect(savePurchaseOrderRequest.request.headers.get('No-Toast-On-Error')).toEqual('true');
      httpTestingController.verify();
    });

    it('should receive an error on saving purchase order', () => {
      const purchaseOrder: PurchaseOrder = {
        id: '111',
        poNumber: '1234',
        status: 'draft',
        supplier: 'Supplier 1',
        description: 'Description of the Purchase Order 1',
        dateRequired: new Date('2021-01-25T06:28:18.000Z'),
        creationDate: new Date('2021-01-25T08:28:18.000Z'),
        internalNotes: 'Notes',
        externalNotes: 'External Notes',
        contact: contactMock,
        site: siteMock
      };
      const purchaseOrdersService: PurchaseOrdersService = TestBed.inject(PurchaseOrdersService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const errors = [];
      purchaseOrdersService.savePurchaseOrder(purchaseOrder).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const savePurchaseOrderRequest = httpTestingController.expectOne(uri);
      const message = 'Server Error';
      const code = 401;
      savePurchaseOrderRequest.flush(null, { status: code, statusText: message });

      expect(savePurchaseOrderRequest.request.method).toEqual('PUT');
      expect(savePurchaseOrderRequest.request.url).toEqual(uri);
      expect(errors.length).toEqual(1);
      expect(errors[0].status).toEqual(code);
      expect(errors[0].statusText).toEqual(message);
      httpTestingController.verify();
    });
  });

  describe('DeletePurchaseOrder()', () => {
    it('should return NoContent on received No Content server response', () => {
      const purchaseOrdersService: PurchaseOrdersService = TestBed.inject(PurchaseOrdersService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let receivedResponse;
      purchaseOrdersService.deletePurchaseOrder('id').subscribe((data) => (receivedResponse = data));

      const deleteUri = uri + '/id';
      const purchaseOrderDeleteRequest = httpTestingController.expectOne(deleteUri);
      const message = 'No Content';
      const code = 204;
      purchaseOrderDeleteRequest.flush(new HttpResponse({ status: code, statusText: message }));

      expect(purchaseOrderDeleteRequest.request.method).toEqual('DELETE');
      expect(purchaseOrderDeleteRequest.request.url).toEqual(deleteUri);
      expect(receivedResponse.status).toBe(code);
      expect(receivedResponse.statusText).toEqual(message);
      httpTestingController.verify();
    });

    it('should return Not Found error on not received Not Found server response', () => {
      const purchaseOrdersService: PurchaseOrdersService = TestBed.inject(PurchaseOrdersService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const errors = [];
      purchaseOrdersService.deletePurchaseOrder('id').subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const deleteUri = uri + '/id';
      const purchaseOrderDeleteRequest = httpTestingController.expectOne(deleteUri);
      const message = 'No Found';
      const code = 404;
      purchaseOrderDeleteRequest.flush(null, { status: code, statusText: message });

      expect(purchaseOrderDeleteRequest.request.method).toEqual('DELETE');
      expect(purchaseOrderDeleteRequest.request.url).toEqual(deleteUri);
      expect(errors.length).toEqual(1);
      expect(errors[0].status).toBe(code);
      expect(errors[0].statusText).toEqual(message);
      httpTestingController.verify();
    });

    it('should be a DELETE call to purchase orders delete uri with "No-Toast-On-Error" in headers', () => {
      const purchaseOrdersService: PurchaseOrdersService = TestBed.inject(PurchaseOrdersService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      purchaseOrdersService.deletePurchaseOrder('id').subscribe();
      const deleteUri = uri + '/id';
      const req = httpTestingController.expectOne(deleteUri);
      expect(req.request.method).toEqual('DELETE');
      expect(req.request.headers.get('No-Toast-On-Error')).toEqual('true');
      httpTestingController.verify();
    });
  });
});
