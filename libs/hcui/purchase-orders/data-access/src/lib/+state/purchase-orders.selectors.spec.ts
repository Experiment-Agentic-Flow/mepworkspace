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
