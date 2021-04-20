import { Contact } from '@hcworkspace/shared/contacts/data-access';
import { Site } from '@hcworkspace/shared/sites/data-access';
import { PurchaseOrder } from '../models/purchase-order';
import { purchaseOrdersQuery } from './purchase-orders.selectors';

describe('PurchaseOrders Selectors', () => {
  let storeState: any = null;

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

    it('getStatusPanel() should return the current status for the panel if is open or not', () => {
      storeState.purchaseOrders.isPanelOpen = true;

      const result = purchaseOrdersQuery.getStatusPanel(storeState);

      expect(result).toEqual(true);
    });
  });
});
