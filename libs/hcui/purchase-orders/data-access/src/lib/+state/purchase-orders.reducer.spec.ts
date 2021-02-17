import { createAction, props } from '@ngrx/store';
import { PurchaseOrder } from '../models/purchase-order';
import { PurchaseOrdersActionTypes } from './purchase-orders.actions';
import { purchaseOrdersReducer, PurchaseOrdersState } from './purchase-orders.reducer';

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
        poNumber: '1234',
        status: 'draft',
        supplier: 'Supplier 1',
        description: 'Description of the Purchase Order 1',
        dateRequired: new Date('2021-01-25T06:28:18.000Z'),
        creationDate: new Date('2021-01-25T08:28:18.000Z'),
        internalNotes: 'Notes',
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

  it('SavePurchaseOrder - should update status to busy', () => {
    const savePurchaseOrderAction = createAction(PurchaseOrdersActionTypes.SavePurchaseOrder);

    const newState = purchaseOrdersReducer(initialState, savePurchaseOrderAction);

    expect(newState).toEqual({ ...initialState, isBusy: true });
  });

  it('SavePurchaseOrderSuccess - should update the list of purchase orders when a new purchase order is created', () => {
    const newPurchaseOrder: PurchaseOrder = {
      id: '111',
      poNumber: '1234',
      status: 'draft',
      supplier: 'Supplier',
      description: 'Description of the Purchase Order',
      dateRequired: new Date('2021-01-25T06:28:18.000Z'),
      creationDate: new Date('2021-01-25T08:28:18.000Z'),
      internalNotes: 'Notes',
    };
    initialState.isBusy = true;
    const updatedPurchaseOrdersList = [...initialState.purchaseOrders, newPurchaseOrder];
    const savePurchaseOrderSuccessAction = createAction(
      PurchaseOrdersActionTypes.SavePurchaseOrderSuccess,
      props<{ payload: PurchaseOrder }>()
    );

    const newState = purchaseOrdersReducer(initialState, savePurchaseOrderSuccessAction({ payload: newPurchaseOrder }));

    expect(newState).toEqual({ ...initialState, purchaseOrders: updatedPurchaseOrdersList, isBusy: false });
  });

  it('SavePurchaseOrderSuccess - should update the list of purchase orders when an existent purchase order is updated', () => {
    const purchaseOrder: PurchaseOrder = {
      id: '111',
      poNumber: '1234',
      status: 'draft',
      supplier: 'Supplier',
      description: 'Description of the Purchase Order',
      dateRequired: new Date('2021-01-25T06:28:18.000Z'),
      creationDate: new Date('2021-01-25T08:28:18.000Z'),
      internalNotes: 'Notes',
    };
    const purchaseOrderNotUpdated: PurchaseOrder = {
      id: '222',
      poNumber: '3234',
      status: 'confirmed',
      supplier: 'Supplier',
      description: 'Description',
      dateRequired: new Date('2021-01-25T06:28:18.000Z'),
      creationDate: new Date('2021-01-25T08:28:18.000Z'),
      internalNotes: 'Notes',
    };
    initialState.purchaseOrders.push(purchaseOrder);
    initialState.purchaseOrders.push(purchaseOrderNotUpdated);
    initialState.isBusy = true;
    const savePurchaseOrderSuccessAction = createAction(
      PurchaseOrdersActionTypes.SavePurchaseOrderSuccess,
      props<{ payload: PurchaseOrder }>()
    );
    purchaseOrder.description = 'Modified description';
    const updatedPurchaseOrdersList = initialState.purchaseOrders.map((item) =>
      item.id === purchaseOrder.id ? purchaseOrder : item
    );

    const newState = purchaseOrdersReducer(initialState, savePurchaseOrderSuccessAction({ payload: purchaseOrder }));

    expect(newState).toEqual({ ...initialState, purchaseOrders: updatedPurchaseOrdersList, isBusy: false });
  });

  it('SavePurchaseOrderFailure - should not update the list of purchase orders and put the busy status on false', () => {
    const newPurchaseOrder: PurchaseOrder = {
      id: '222',
      poNumber: '3234',
      status: 'confirmed',
      supplier: 'Supplier',
      description: 'Description',
      dateRequired: new Date('2021-01-25T06:28:18.000Z'),
      creationDate: new Date('2021-01-25T08:28:18.000Z'),
      internalNotes: 'Notes',
    };
    initialState.isBusy = true;
    const updatedPurchaseOrdersList = [...initialState.purchaseOrders, newPurchaseOrder];
    const savePurchaseOrderFailureAction = createAction(PurchaseOrdersActionTypes.SavePurchaseOrderFailure);

    const newState = purchaseOrdersReducer(initialState, savePurchaseOrderFailureAction);

    expect(newState).toEqual({ ...initialState, isBusy: false });
    expect(newState).not.toEqual({ ...initialState, purchaseOrders: updatedPurchaseOrdersList });
  });
});
