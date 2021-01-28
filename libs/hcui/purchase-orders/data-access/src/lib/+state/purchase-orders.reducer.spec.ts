import { createAction, props } from '@ngrx/store';
import { PurchaseOrder } from '../models/purchase-order';
import { PurchaseOrdersActionTypes } from './purchase-orders.actions';
import { purchaseOrdersReducer, PurchaseOrdersState, reducer } from './purchase-orders.reducer';

describe('PurchaseOrders Reducer', () => {
  let initialState: PurchaseOrdersState;

  beforeEach(() => {
    initialState = {
      purchaseOrders: [],
      hasLoadedPurchaseOrders: undefined,
      isBusy: false,
    };
  });

  it('LoadPurchaseOrdersSuccess should load successfully the purchase orders', () => {
    const loadedPuchaseOrders: PurchaseOrder[] = [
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
    const loadPurchaseOrdersSuccessAction = createAction(
      PurchaseOrdersActionTypes.LoadPurchaseOrdersSuccess,
      props<{ payload: PurchaseOrder[] }>()
    );

    const newState = purchaseOrdersReducer(
      initialState,
      loadPurchaseOrdersSuccessAction({ payload: loadedPuchaseOrders })
    );

    expect(newState).toEqual({ ...initialState, purchaseOrders: loadedPuchaseOrders, hasLoadedPurchaseOrders: true });
  });

  it('LoadPurchaseOrdersFailure should fail the load of the purchase orders', () => {
    const loadPurchaseOrdersFailureAction = createAction(PurchaseOrdersActionTypes.LoadPurchaseOrdersFailure);

    const newState = purchaseOrdersReducer(initialState, loadPurchaseOrdersFailureAction());

    expect(newState).toEqual({ ...initialState, purchaseOrders: [], hasLoadedPurchaseOrders: false });
  });
});
