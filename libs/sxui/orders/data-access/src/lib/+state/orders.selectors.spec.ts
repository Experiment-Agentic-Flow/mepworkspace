import { OrderLineViewModel, OrderStatusEnum, OrderViewModel } from '@hcworkspace/sxui/orders/model';
import { OrdersState } from './orders.reducer';
import * as OrdersSelectors from './orders.selectors';

describe('Orders Selectors', () => {
  let storeState: {
    orders: OrdersState;
  };

  const mockOrder1 = {
    accountNo: 'account-no-1',
    billingAddress: 'billing-address-1',
    bomName: 'bom-name-1',
    contactEmails: ['contact-email-1'],
    id: 'id-1',
    internalNotes: 'internal-notes-1',
    isDigital: false,
    isEmailToSupplier: false,
    projectName: 'project-name-1',
    purchaseOrderNo: 'purchase-order-no-1',
    requiredByDate: new Date(),
    shippingAddress: 'shipping-address-1',
    status: OrderStatusEnum.Draft,
    supplierName: 'supplier-name-1',
    totalOrderCost: 1000,
    totalOrderQuantity: 10
  } as OrderViewModel;

  const mockOrder2 = {
    accountNo: 'account-no-2',
    billingAddress: 'billing-address-2',
    bomName: 'bom-name-2',
    contactEmails: ['contact-email-2'],
    id: 'id-2',
    internalNotes: 'internal-notes-2',
    isDigital: false,
    isEmailToSupplier: false,
    projectName: 'project-name-2',
    purchaseOrderNo: 'purchase-order-no-2',
    requiredByDate: new Date(),
    shippingAddress: 'shipping-address-2',
    status: OrderStatusEnum.Draft,
    supplierName: 'supplier-name-2',
    totalOrderCost: 1000,
    totalOrderQuantity: 10
  } as OrderViewModel;

  const mockOrderViews = [
    mockOrder1,
    mockOrder2
  ] as OrderViewModel[];

  const mockOrderLineViews = [
    {
      bomLineId: 'bom-line-id-1',
      catalogNumber: 'catalog-number-1',
      componentId: 'component-id-1',
      currency: 'USD',
      description: 'description-1',
      id: 'id-1',
      manufacturer: 'manufacturer-1',
      orderId: 'order-id-1',
      quantity: 10,
      size: 'size-1',
      totalPrice: 100,
      unitPrice: 10,
      uom: 1,
    },
  ] as OrderLineViewModel[];

  beforeEach(() => {
    storeState = {
      orders: {
        orderId: '',
        orderIds: [],
        order: undefined,
        orders: [],
        orderLines: [],
        ordersBreadcrumbs: []
      },
    };
  });

  describe('getOrderIds', () => {
    it('should return the order ids', () => {
      storeState = {
        orders: {
          ...storeState.orders,
          orderIds: ['1', '2']
        }
      }
      const result = OrdersSelectors.getOrderIds(storeState);

      expect(result).toEqual(['1', '2']);
    });
  });

  describe('getOrder', () => {
    it('should return the order', () => {
      storeState = {
        orders: {
          ...storeState.orders,
          order: mockOrder1
        }
      }
      const result = OrdersSelectors.getOrder(storeState);

      expect(result).toEqual(mockOrder1);
    });
  });

  describe('getOrders', () => {
    it('should return the orders', () => {
      storeState = {
        orders: {
          ...storeState.orders,
          orders: mockOrderViews
        }
      };

      const result = OrdersSelectors.getOrders(storeState);
      expect(result).toEqual(mockOrderViews);
    });
  });

  describe('getOrderLines', () => {
    it('should return the order lines', () => {
      storeState = {
        orders: {
          ...storeState.orders,
          orderLines: mockOrderLineViews
        }
      }
      const result = OrdersSelectors.getOrderLines(storeState);

      expect(result).toEqual(mockOrderLineViews);
    });
  });

  describe('getActiveOrderLines', () => {
    it('should return order lines that have not been deleted', () => {
      const orderLineViews = [
        {
          bomLineId: 'bom-line-id-1',
          catalogNumber: 'catalog-number-1',
          componentId: 'component-id-1',
          currency: 'USD',
          description: 'description-1',
          id: 'id-1',
          manufacturer: 'manufacturer-1',
          orderId: 'order-id-1',
          quantity: 10,
          size: 'size-1',
          totalPrice: 100,
          unitPrice: 10,
          uom: 1,
          isDeleted: true
        },
        {
          bomLineId: 'bom-line-id-2',
          catalogNumber: 'catalog-number-2',
          componentId: 'component-id-2',
          currency: 'USD',
          description: 'description-2',
          id: 'id-2',
          manufacturer: 'manufacturer-2',
          orderId: 'order-id-1',
          quantity: 20,
          size: 'size-2',
          totalPrice: 200,
          unitPrice: 20,
          uom: 1,
        },
      ] as OrderLineViewModel[];

      storeState = {
        orders: {
          ...storeState.orders,
          orderLines: orderLineViews
        }
      }
      const result = OrdersSelectors.getActiveOrderLines(storeState);

      expect(result.length).toEqual(1);
      expect(result[0].bomLineId).toEqual('bom-line-id-2');
    });
  });

  describe('getOrdersBreadcrumbs', () => {
    it('should return orders breadcrumbs', () => {
      storeState = {
        orders: {
          ...storeState.orders,
          ordersBreadcrumbs: [{ name: 'orders', path: '/orders' }]
        }
      }
      const result = OrdersSelectors.getOrdersBreadcrumbs(storeState);

      expect(result).toEqual([{ name: 'orders', path: '/orders' }]);
    });
  });
});
