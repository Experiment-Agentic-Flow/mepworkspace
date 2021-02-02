import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { PurchaseOrdersFacade } from './purchase-orders.facade';
import { PurchaseOrdersState } from './purchase-orders.reducer';
import { PurchaseOrder } from '../models/purchase-order';
import { purchaseOrdersQuery } from './purchase-orders.selectors';
import { EMPTY, of } from 'rxjs';
import { loadPurchaseOrders } from './purchase-orders.actions';

describe('PurchaseOrdersFacade', () => {
  const initialState: PurchaseOrdersState = {
    purchaseOrders: [],
    hasLoadedPurchaseOrders: false,
    isBusy: false,
  };
  let store: MockStore<PurchaseOrdersState>;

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
        status: 'Draft',
        supplier: 'Supplier 1',
        description: 'Description of the Purchase Order 1',
        dateRequired: new Date('2021-01-25T06:28:18.000Z'),
        creationDate: new Date('2021-01-25T08:28:18.000Z'),
      },
      {
        id: '222',
        poNumber: '5678',
        status: 'Draft',
        supplier: 'Supplier 2',
        description: 'Description of the Purchase Order 2',
        dateRequired: new Date('2021-01-25T06:28:18.000Z'),
        creationDate: new Date('2021-01-25T08:28:18.000Z'),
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

    expect(action).toEqual(loadPurchaseOrders());
  });
});
