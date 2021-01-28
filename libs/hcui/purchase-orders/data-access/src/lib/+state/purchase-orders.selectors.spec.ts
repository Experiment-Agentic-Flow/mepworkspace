import { PurchaseOrder } from '../models/purchase-order';
import { purchaseOrdersQuery } from './purchase-orders.selectors';

describe('PurchaseOrders Selectors', () => {
  let storeState: any = null;

  beforeEach(() => {
    storeState = {
      purchaseOrders: {
        purchaseOrders: [],
        hasLoadedPurchaseOrders: false,
        isBusy: false,
      },
    };
  });

  describe('PurchaseOrders Selectors', () => {
    it('getPurchaseOrders() should return the list of loaded purchase orders', () => {
      const loadedPurchaseOrders: PurchaseOrder[] = [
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
      storeState.purchaseOrders.purchaseOrders = loadedPurchaseOrders;

      const result = purchaseOrdersQuery.getPurchaseOrders(storeState);

      expect(result).toEqual(loadedPurchaseOrders);
    });

    it('getLoadedPurchaseOrdersStatus() should return the current status for hasLoadedPurchaseOrders', () => {
      storeState.purchaseOrders.hasLoadedPurchaseOrders = true;

      const result = purchaseOrdersQuery.getLoadedPurchaseOrdersStatus(storeState);

      expect(result).toEqual(true);
    });

    it('getBusySpinnerStatus() should return the current status for the busy spinner', () => {
      storeState.purchaseOrders.isBusy = true;

      const result = purchaseOrdersQuery.getBusySpinnerStatus(storeState);

      expect(result).toEqual(true);
    });
  });
});
