import { HttpResponse } from '@angular/common/http';
import { TestBed, inject } from '@angular/core/testing';
import { Observable, of } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, hot } from '@nrwl/angular/testing';
import { PurchaseOrdersEffects } from './purchase-orders.effects';
import * as PurchaseOrdersActions from './purchase-orders.actions';
import { PurchaseOrdersService } from '../services/purchase-orders.service';
import { PurchaseOrdersFacade } from './purchase-orders.facade';
import { PurchaseOrder } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/utils-common';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { Contact } from '@hcworkspace/shared/contacts/data-access';
import { Site } from '@hcworkspace/shared/sites/data-access';

describe('PurchaseOrdersEffects', () => {
  let actions$: Observable<any>;
  let effects: PurchaseOrdersEffects;

  const toastServiceStub = <any>{
    error(message: string) {},
  };

  const purchaseOrdersFacadeStub = <any>{
    get purchaseOrders$() {
      return of([]);
    },
    get loadedPurchaseOrdersStatus$() {
      return of(false);
    },
  };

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
      imports: [TranslocoTestingModule, RouterTestingModule],
      providers: [
        PurchaseOrdersEffects,
        { provide: ToastService, useFactory: () => toastServiceStub },
        provideMockActions(() => actions$),
        {
          provide: PurchaseOrdersService,
          useValue: {
            getPurchaseOrders: jasmine.createSpy(),
            savePurchaseOrder: jasmine.createSpy(),
            deletePurchaseOrder: jasmine.createSpy(),
          },
        },
        { provide: PurchaseOrdersFacade, useFactory: () => purchaseOrdersFacadeStub },
      ],
    });
  });

  it('should be created', inject([PurchaseOrdersEffects], (effects: PurchaseOrdersEffects) => {
    expect(effects).toBeTruthy();
  }));

  describe('loadPurchaseOrders$', () => {
    it('should dispatch  a load purchase order success action with a list of purchase orders as payload when the store has purchase orders loaded', () => {
      const puchaseOrders: PurchaseOrder[] = [
        {
          id: '111',
          poNumber: '1234',
          status: 'draft',
          supplier: 'Supplier',
          description: 'Description of the Purchase Order',
          dateRequired: new Date('2021-01-25T06:28:18.000Z'),
          creationDate: new Date('2021-01-25T08:28:18.000Z'),
          internalNotes: 'Notes',
          externalNotes: 'External Notes',
          contact: contactMock,
          site: siteMock
        },
      ];
      const purchaseOrdersFacade = TestBed.inject(PurchaseOrdersFacade);
      spyOnProperty(purchaseOrdersFacade, 'purchaseOrders$').and.returnValue(hot('-a', { a: puchaseOrders }));
      spyOnProperty(purchaseOrdersFacade, 'loadedPurchaseOrdersStatus$').and.returnValue(hot('-a', { a: true }));

      effects = TestBed.inject(PurchaseOrdersEffects);
      const purchaseOrdersService = TestBed.inject(PurchaseOrdersService) as jasmine.SpyObj<PurchaseOrdersService>;

      actions$ = hot('--a', { a: PurchaseOrdersActions.loadPurchaseOrders() });

      const expected = cold('--b', { b: PurchaseOrdersActions.loadPurchaseOrdersSuccess({ payload: puchaseOrders }) });

      expect(effects.loadPurchaseOrders$).toBeObservable(expected);
      expect(purchaseOrdersService.getPurchaseOrders).not.toHaveBeenCalled();
    });

    it('should dispach a load purchase order success action with a list of purchase orders as payload when the service returns an observable of purchase orders', () => {
      effects = TestBed.inject(PurchaseOrdersEffects);
      const purchaseOrdersService = TestBed.inject(PurchaseOrdersService) as jasmine.SpyObj<PurchaseOrdersService>;
      const puchaseOrders: PurchaseOrder[] = [
        {
          id: '111',
          poNumber: '1234',
          status: 'draft',
          supplier: 'Supplier',
          description: 'Description of the Purchase Order',
          dateRequired: new Date('2021-01-25T06:28:18.000Z'),
          creationDate: new Date('2021-01-25T08:28:18.000Z'),
          internalNotes: 'Notes',
          externalNotes: 'External Notes',
          contact: contactMock,
          site: siteMock
        },
      ];
      const response = cold('-a|', { a: puchaseOrders });
      purchaseOrdersService.getPurchaseOrders.and.returnValue(response);
      actions$ = hot('-a', { a: PurchaseOrdersActions.loadPurchaseOrders() });

      const expected = cold('--b', { b: PurchaseOrdersActions.loadPurchaseOrdersSuccess({ payload: puchaseOrders }) });

      expect(effects.loadPurchaseOrders$).toBeObservable(expected);
      expect(purchaseOrdersService.getPurchaseOrders).toHaveBeenCalledTimes(1);
    });

    it('should dispach a load purchase order failure action when the service returns an error', () => {
      effects = TestBed.inject(PurchaseOrdersEffects);
      const error = 'Network communication error';

      const purchaseOrdersService = TestBed.inject(PurchaseOrdersService) as jasmine.SpyObj<PurchaseOrdersService>;
      purchaseOrdersService.getPurchaseOrders.and.returnValue(cold('-#|', {}, error));

      actions$ = hot('-a', { a: PurchaseOrdersActions.loadPurchaseOrders() });
      expect(effects.loadPurchaseOrders$).toBeObservable(
        cold('--b', { b: PurchaseOrdersActions.loadPurchaseOrdersFailure() })
      );

      expect(purchaseOrdersService.getPurchaseOrders).toHaveBeenCalledTimes(1);
    });

    it('should show a red toaster to notify the user that load has failed when the service returns an error', () => {
      effects = TestBed.inject(PurchaseOrdersEffects);
      const error = 'Network communication error';

      const purchaseOrdersService = TestBed.inject(PurchaseOrdersService) as jasmine.SpyObj<PurchaseOrdersService>;
      purchaseOrdersService.getPurchaseOrders.and.returnValue(cold('-#|', {}, error));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      actions$ = hot('-a', { a: PurchaseOrdersActions.loadPurchaseOrders() });
      expect(effects.loadPurchaseOrders$).toBeObservable(
        cold('--b', { b: PurchaseOrdersActions.loadPurchaseOrdersFailure() })
      );

      expect(toastSpy).toHaveBeenCalledTimes(1);
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('savePurchaseOrder$', () => {
    it('should dispatch a save purchase order success action when service returns observable of purchase order', () => {
      effects = TestBed.inject(PurchaseOrdersEffects);
      const purchaseOrdersService = TestBed.inject(PurchaseOrdersService) as jasmine.SpyObj<PurchaseOrdersService>;
      const purchaseOrder: PurchaseOrder = {
        id: '111',
        poNumber: '1234',
        status: 'draft',
        supplier: 'Supplier',
        description: 'Description of the Purchase Order',
        dateRequired: new Date('2021-01-25T06:28:18.000Z'),
        creationDate: new Date('2021-01-25T08:28:18.000Z'),
        internalNotes: 'Notes',
        externalNotes: 'External Notes',
        contact: contactMock,
        site: siteMock
      };
      const action = PurchaseOrdersActions.savePurchaseOrder({ payload: purchaseOrder });
      const outcome = PurchaseOrdersActions.savePurchaseOrderSuccess({ payload: purchaseOrder });
      actions$ = hot('-a', { a: action });
      const response = cold('-a|', { a: purchaseOrder });
      const expected = cold('--b', { b: outcome });

      purchaseOrdersService.savePurchaseOrder.and.returnValue(response);

      expect(effects.savePurchaseOrder$).toBeObservable(expected);
      expect(purchaseOrdersService.savePurchaseOrder).toHaveBeenCalledTimes(1);
    });

    it('should dispatch a save purchase order failure action when service returns an error', () => {
      effects = TestBed.inject(PurchaseOrdersEffects);
      const purchaseOrder: PurchaseOrder = {
        id: '111',
        poNumber: '1234',
        status: 'draft',
        supplier: 'Supplier',
        description: 'Description of the Purchase Order',
        dateRequired: new Date('2021-01-25T06:28:18.000Z'),
        creationDate: new Date('2021-01-25T08:28:18.000Z'),
        internalNotes: 'Notes',
        externalNotes: 'External Notes',
        contact: contactMock,
        site: siteMock
      };
      const error = 'Network communication error';

      const purchaseOrdersService = TestBed.inject(PurchaseOrdersService) as jasmine.SpyObj<PurchaseOrdersService>;
      purchaseOrdersService.savePurchaseOrder.and.returnValue(cold('-#|', {}, error));

      actions$ = hot('-a', { a: PurchaseOrdersActions.savePurchaseOrder({ payload: purchaseOrder }) });
      const expected = cold('--b', { b: PurchaseOrdersActions.savePurchaseOrderFailure() });

      expect(effects.savePurchaseOrder$).toBeObservable(expected);
      expect(purchaseOrdersService.savePurchaseOrder).toHaveBeenCalledTimes(1);
    });

    it('should show a red toaster to notify the user that save has failed when the service returns an error', () => {
      effects = TestBed.inject(PurchaseOrdersEffects);
      const error = 'Network communication error';
      const purchaseOrder: PurchaseOrder = {
        id: '111',
        poNumber: '1234',
        status: 'draft',
        supplier: 'Supplier',
        description: 'Description of the Purchase Order',
        dateRequired: new Date('2021-01-25T06:28:18.000Z'),
        creationDate: new Date('2021-01-25T08:28:18.000Z'),
        internalNotes: 'Notes',
        externalNotes: 'External Notes',
        contact: contactMock,
        site: siteMock
      };

      const purchaseOrdersService = TestBed.inject(PurchaseOrdersService) as jasmine.SpyObj<PurchaseOrdersService>;
      purchaseOrdersService.savePurchaseOrder.and.returnValue(cold('-#|', {}, error));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      actions$ = hot('-a', { a: PurchaseOrdersActions.savePurchaseOrder({ payload: purchaseOrder }) });
      expect(effects.savePurchaseOrder$).toBeObservable(
        cold('--b', { b: PurchaseOrdersActions.savePurchaseOrderFailure() })
      );

      expect(toastSpy).toHaveBeenCalledTimes(1);
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('deletePurchaseOrder$', () => {
    it('should dispatch a delete purchase order success action when service returns observable of purchase order', () => {
      effects = TestBed.inject(PurchaseOrdersEffects);
      const purchaseOrdersService = TestBed.inject(PurchaseOrdersService) as jasmine.SpyObj<PurchaseOrdersService>;
      const purchaseOrderId = 'id';
      const action = PurchaseOrdersActions.deletePurchaseOrder({ payload: purchaseOrderId });
      const outcome = PurchaseOrdersActions.deletePurchaseOrderSuccess({ payload: purchaseOrderId });
      actions$ = hot('-a', { a: action });
      const response = cold('-a|', new HttpResponse({ status: 204, statusText: 'No Content' }));
      const expected = cold('--b', { b: outcome });

      purchaseOrdersService.deletePurchaseOrder.and.returnValue(response);

      expect(effects.deletePurchaseOrder$).toBeObservable(expected);
      expect(purchaseOrdersService.deletePurchaseOrder).toHaveBeenCalledTimes(1);
    });

    it('should dispatch a delete purchase order failure action when service returns an error and notify the user', () => {
      effects = TestBed.inject(PurchaseOrdersEffects);
      const purchaseOrdersService = TestBed.inject(PurchaseOrdersService) as jasmine.SpyObj<PurchaseOrdersService>;
      const error = 'Not Found';
      const action = PurchaseOrdersActions.deletePurchaseOrder({ payload: 'id' });
      const outcome = PurchaseOrdersActions.deletePurchaseOrderFailure();

      actions$ = hot('-a', { a: action });
      const response = cold('-#|', {}, error);
      purchaseOrdersService.deletePurchaseOrder.and.returnValue(response);

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const expected = cold('--b', { b: outcome });
      expect(effects.deletePurchaseOrder$).toBeObservable(expected);
      expect(toastSpy).toHaveBeenCalledTimes(1);
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch a delete purchase order failure action when service returns an error', () => {
      effects = TestBed.inject(PurchaseOrdersEffects);
      const purchaseOrderId = 'id';
      const error = 'Network communication error';

      const purchaseOrdersService = TestBed.inject(PurchaseOrdersService) as jasmine.SpyObj<PurchaseOrdersService>;
      purchaseOrdersService.deletePurchaseOrder.and.returnValue(cold('-#|', {}, error));

      actions$ = hot('-a', { a: PurchaseOrdersActions.deletePurchaseOrder({ payload: purchaseOrderId }) });
      const expected = cold('--b', { b: PurchaseOrdersActions.deletePurchaseOrderFailure() });

      expect(effects.deletePurchaseOrder$).toBeObservable(expected);
      expect(purchaseOrdersService.deletePurchaseOrder).toHaveBeenCalledTimes(1);
    });

    it('should show a red toaster to notify the user that delete has failed when the service returns an error', () => {
      effects = TestBed.inject(PurchaseOrdersEffects);
      const error = 'Network communication error';
      const purchaseOrderId = 'id';

      const purchaseOrdersService = TestBed.inject(PurchaseOrdersService) as jasmine.SpyObj<PurchaseOrdersService>;
      purchaseOrdersService.deletePurchaseOrder.and.returnValue(cold('-#|', {}, error));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      actions$ = hot('-a', { a: PurchaseOrdersActions.deletePurchaseOrder({ payload: purchaseOrderId }) });
      expect(effects.deletePurchaseOrder$).toBeObservable(
        cold('--b', { b: PurchaseOrdersActions.deletePurchaseOrderFailure() })
      );

      expect(toastSpy).toHaveBeenCalledTimes(1);
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });
});
