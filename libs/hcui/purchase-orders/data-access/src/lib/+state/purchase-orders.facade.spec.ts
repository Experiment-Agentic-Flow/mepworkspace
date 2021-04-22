import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { PurchaseOrdersFacade } from './purchase-orders.facade';
import { PurchaseOrdersState } from './purchase-orders.reducer';
import { PurchaseOrder } from '@hcworkspace/data-models/estimate-models';
import { purchaseOrdersQuery } from './purchase-orders.selectors';
import { EMPTY, of } from 'rxjs';
import * as PurchaseOrdersAction from './purchase-orders.actions';
import { Contact } from '@hcworkspace/shared/contacts/data-access';
import { Site } from '@hcworkspace/shared/sites/data-access';

describe('PurchaseOrdersFacade', () => {
  const initialState: PurchaseOrdersState = {
    purchaseOrders: [],
    hasLoadedPurchaseOrders: false,
    isBusy: false,
    isPanelOpen: false,
  };
  let store: MockStore<PurchaseOrdersState>;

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
      imports: [],
      providers: [
        PurchaseOrdersFacade,
        provideMockStore({
          initialState,
        }),
      ],
    });
    store = TestBed.inject(Store) as MockStore<PurchaseOrdersState>;
  });

  it('purchaseOrders$ should return the loaded purchase orders', () => {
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
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === purchaseOrdersQuery.getPurchaseOrders) {
        return of(puchaseOrders);
      }
      return EMPTY;
    });
    const facade = new PurchaseOrdersFacade(store);
    let expectedPurchaseOrders = [];

    facade.purchaseOrders$.subscribe((receivedPurchaseOrders) => (expectedPurchaseOrders = receivedPurchaseOrders));

    expect(expectedPurchaseOrders).toEqual(puchaseOrders);
  });

  it('loadedPurchaseOrdersStatus$ should return true if purchase orders are loaded', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === purchaseOrdersQuery.getLoadedPurchaseOrdersStatus) {
        return of(true);
      }
      return EMPTY;
    });
    const facade = new PurchaseOrdersFacade(store);
    let expectedLoadedPurchaseOrdersStatus = false;

    facade.loadedPurchaseOrdersStatus$.subscribe(
      (receivedLoadedPurchaseOrdersStatus) => (expectedLoadedPurchaseOrdersStatus = receivedLoadedPurchaseOrdersStatus)
    );

    expect(expectedLoadedPurchaseOrdersStatus).toEqual(true);
  });

  it('busySpinnerStatus$ should return true if purchase orders are loading', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === purchaseOrdersQuery.getBusySpinnerStatus) {
        return of(true);
      }
      return EMPTY;
    });
    const facade = new PurchaseOrdersFacade(store);
    let expectedBusySpinnerStatus = false;

    facade.busySpinnerStatus$.subscribe(
      (receivedBusySpinnerStatus) => (expectedBusySpinnerStatus = receivedBusySpinnerStatus)
    );

    expect(expectedBusySpinnerStatus).toEqual(true);
  });

  it('loadPurchaseOrders() should dispatch a LoadPurchaseOrders action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const facade = new PurchaseOrdersFacade(store);

    facade.loadPurchaseOrders();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(PurchaseOrdersAction.loadPurchaseOrders());
  });

  it('savePurchaseOrder() should dispatch a save purchase order action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const facade = new PurchaseOrdersFacade(store);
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

    facade.savePurchaseOrder(purchaseOrder);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(PurchaseOrdersAction.savePurchaseOrder({ payload: purchaseOrder }));
  });

  it('deletePurchaseOrder() shoud dispatch a delete purchase order action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const facade = new PurchaseOrdersFacade(store);
    const purchaseOrderId = 'id';

    facade.deletePurchaseOrder(purchaseOrderId);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(PurchaseOrdersAction.deletePurchaseOrder({ payload: purchaseOrderId }));
  });

  it('isPanelOpen$ should return true if purchase orders panel are open', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === purchaseOrdersQuery.getStatusPanel) {
        return of(true);
      }
      return EMPTY;
    });
    const facade = new PurchaseOrdersFacade(store);
    let expectedPanelOpenStatus = false;

    facade.isPanelOpen$.subscribe((receivedPanelOpenStatus) => (expectedPanelOpenStatus = receivedPanelOpenStatus));

    expect(expectedPanelOpenStatus).toEqual(true);
  });

  it('openSliderPanel() should dispatch a OpenPanel action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const facade = new PurchaseOrdersFacade(store);

    facade.openSliderPanel();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(PurchaseOrdersAction.openPanel());
  });

  it('closeSliderPanel() should dispatch a OpenPanel action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const facade = new PurchaseOrdersFacade(store);

    facade.closeSliderPanel();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(PurchaseOrdersAction.closePanel());
  });

  it('loadSites() should dispatch a LoadSites action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');
    const facade = new PurchaseOrdersFacade(store);

    facade.loadSites();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(PurchaseOrdersAction.loadSites());
  });

  it('loadContacts() should dispatch a LoadContacts action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');
    const facade = new PurchaseOrdersFacade(store);

    facade.loadContacts();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(PurchaseOrdersAction.loadContacts());
  });

});
