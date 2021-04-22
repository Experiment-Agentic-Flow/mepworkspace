import { Contact } from '@hcworkspace/shared/contacts/data-access';
import { Site } from '@hcworkspace/shared/sites/data-access';
import { createAction, props } from '@ngrx/store';
import { PurchaseOrder } from '@hcworkspace/data-models/estimate-models';
import { PurchaseOrdersActionTypes, deletePurchaseOrderSuccess } from './purchase-orders.actions';
import { purchaseOrdersReducer, PurchaseOrdersState } from './purchase-orders.reducer';

describe('PurchaseOrders Reducer', () => {
  let initialState: PurchaseOrdersState;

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
    initialState = {
      purchaseOrders: [],
      hasLoadedPurchaseOrders: undefined,
      isBusy: false,
      isPanelOpen: false,
    };
  });

  it('DeletePurchaseOrderSuccess - should update the purchase orders list when then purchase order has been successfuly deleted', () => {
    const purchaseOrderToBeDeleted: PurchaseOrder = {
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
    const purchaseOrderToPersist: PurchaseOrder = {
      id: '222',
      poNumber: '3234',
      status: 'confirmed',
      supplier: 'Supplier',
      description: 'Description',
      dateRequired: new Date('2021-01-25T06:28:18.000Z'),
      creationDate: new Date('2021-01-25T08:28:18.000Z'),
      internalNotes: 'Notes',
      externalNotes: 'External Notes',
      contact: contactMock,
      site: siteMock
    };
    const initialPurchaseOrders: PurchaseOrder[] = [purchaseOrderToBeDeleted, purchaseOrderToPersist];
    const purchaseOrdersAfterDelete = [purchaseOrderToPersist];
    initialState.isBusy = true;
    initialState.isPanelOpen = true;
    initialState.purchaseOrders = initialPurchaseOrders;

    const newState = purchaseOrdersReducer(
      initialState,
      deletePurchaseOrderSuccess({ payload: purchaseOrderToBeDeleted.id })
    );

    expect(newState).toEqual({
      ...initialState,
      purchaseOrders: purchaseOrdersAfterDelete,
      isBusy: false,
      isPanelOpen: false,
    });
  });

  it('DeletePurchaseOrderSuccess - should not update the purchase orders list when then purchase order id is not been successfuly deleted', () => {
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

    const initialPurchaseOrders: PurchaseOrder[] = [purchaseOrder];
    const purchaseOrdersAfterDelete = [purchaseOrder];
    initialState.isBusy = true;
    initialState.isPanelOpen = true;
    initialState.purchaseOrders = initialPurchaseOrders;

    const newState = purchaseOrdersReducer(initialState, deletePurchaseOrderSuccess({ payload: purchaseOrder.id + 1 }));

    expect(newState).toEqual({
      ...initialState,
      purchaseOrders: purchaseOrdersAfterDelete,
      isBusy: false,
      isPanelOpen: false,
    });
  });

  it('DeletePurchaseOrder - should update status to panel open', () => {
    const deletePurchaseOrderAction = createAction(PurchaseOrdersActionTypes.DeletePurchaseOrder);
    initialState.isPanelOpen = false;

    const newState = purchaseOrdersReducer(initialState, deletePurchaseOrderAction);
    expect(newState).toEqual({ ...initialState, isBusy: true, isPanelOpen: true });
  });

  it('DeletePurchaseOrderFailure - should put the busy status on false', () => {
    initialState.isBusy = true;
    initialState.isPanelOpen = true;
    const deletePurchaseOrderAction = createAction(PurchaseOrdersActionTypes.DeletePurchaseOrderFailure);

    const newState = purchaseOrdersReducer(initialState, deletePurchaseOrderAction);

    expect(newState).toEqual({ ...initialState, isBusy: false });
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

  it('closePanel - should update status to isPanelOpen', () => {
    const closePanelPurchaseOrderAction = createAction(PurchaseOrdersActionTypes.CloseSliderPanel);
    initialState.isPanelOpen = true;

    const newState = purchaseOrdersReducer(initialState, closePanelPurchaseOrderAction);

    expect(newState).toEqual({ ...initialState, isBusy: false, isPanelOpen: false });
  });

  it('openPanel - should update status to isPanelOpen', () => {
    const openPanelPurchaseOrderAction = createAction(PurchaseOrdersActionTypes.OpenSliderPanel);

    const newState = purchaseOrdersReducer(initialState, openPanelPurchaseOrderAction);

    expect(newState).toEqual({ ...initialState, isBusy: false, isPanelOpen: true });
  });

  it('SavePurchaseOrder - should update status to isPanelOpen', () => {
    const savePurchaseOrderAction = createAction(PurchaseOrdersActionTypes.SavePurchaseOrder);
    initialState.isPanelOpen = false;

    const newState = purchaseOrdersReducer(initialState, savePurchaseOrderAction);

    expect(newState).toEqual({ ...initialState, isBusy: true, isPanelOpen: true });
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
      externalNotes: 'External Notes',
      contact: contactMock,
      site: siteMock
    };
    initialState.isBusy = true;
    initialState.isPanelOpen = true;
    const updatedPurchaseOrdersList = [...initialState.purchaseOrders, newPurchaseOrder];
    const savePurchaseOrderSuccessAction = createAction(
      PurchaseOrdersActionTypes.SavePurchaseOrderSuccess,
      props<{ payload: PurchaseOrder }>()
    );

    const newState = purchaseOrdersReducer(initialState, savePurchaseOrderSuccessAction({ payload: newPurchaseOrder }));

    expect(newState).toEqual({
      ...initialState,
      purchaseOrders: updatedPurchaseOrdersList,
      isBusy: false,
      isPanelOpen: false,
    });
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
      externalNotes: 'External Notes',
      contact: contactMock,
      site: siteMock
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
      externalNotes: 'External Notes',
      contact: contactMock,
      site: siteMock
    };
    initialState.purchaseOrders.push(purchaseOrder);
    initialState.purchaseOrders.push(purchaseOrderNotUpdated);
    initialState.isBusy = true;
    initialState.isPanelOpen = true;
    const savePurchaseOrderSuccessAction = createAction(
      PurchaseOrdersActionTypes.SavePurchaseOrderSuccess,
      props<{ payload: PurchaseOrder }>()
    );
    purchaseOrder.description = 'Modified description';
    const updatedPurchaseOrdersList = initialState.purchaseOrders.map((item) =>
      item.id === purchaseOrder.id ? purchaseOrder : item
    );

    const newState = purchaseOrdersReducer(initialState, savePurchaseOrderSuccessAction({ payload: purchaseOrder }));

    expect(newState).toEqual({
      ...initialState,
      purchaseOrders: updatedPurchaseOrdersList,
      isBusy: false,
      isPanelOpen: false,
    });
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
      externalNotes: 'External Notes',
      contact: contactMock,
      site: siteMock
    };
    initialState.isBusy = true;
    initialState.isPanelOpen = true;
    const updatedPurchaseOrdersList = [...initialState.purchaseOrders, newPurchaseOrder];
    const savePurchaseOrderFailureAction = createAction(PurchaseOrdersActionTypes.SavePurchaseOrderFailure);

    const newState = purchaseOrdersReducer(initialState, savePurchaseOrderFailureAction);

    expect(newState).toEqual({ ...initialState, isBusy: false, isPanelOpen: true });
    expect(newState).not.toEqual({ ...initialState, purchaseOrders: updatedPurchaseOrdersList });
  });
});
