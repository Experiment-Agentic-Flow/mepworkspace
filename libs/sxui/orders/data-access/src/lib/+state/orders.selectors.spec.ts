import { OrderLineViewModel, OrderStatusEnum, OrderViewModel } from '@hcworkspace/sxui/orders/model';
import { OrdersState } from './orders.reducer';
import * as OrdersSelectors from './orders.selectors';

describe('Orders Selectors', () => {
  let storeState: {
    orders: OrdersState;
  };
  beforeEach(() => {
    storeState = {
      orders: {
        orderIds: [],
        order: undefined,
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
      const orderView: OrderViewModel = {
        accountNo: 'account-no-1',
        billingAddress: 'billing-address-1',
        bomName: 'bom-name-1',
        contactEmails: ['contact-email-1'],
        id: 'id-1',
        internalNotes: 'internal-notes-1',
        isEmailToSupplier: false,
        projectName: 'project-name-1',
        purchaseOrderNo: 'purchase-order-no-1',
        requiredByDate: new Date(),
        shippingAddress: 'shipping-address-1',
        status: OrderStatusEnum.Draft,
        supplierName: 'supplier-name-1',
        totalOrderCost: 1000,
        totalOrderQuantity: 10,
        isDigital: false
      };
      
      storeState = {
        orders: {
          ...storeState.orders,
          order: orderView
        }
      }
      const result = OrdersSelectors.getOrder(storeState);

      expect(result).toEqual(orderView);
    });
  });

  describe('getOrderLines', () => {
    it('should return the order lines', () => {
      const orderLineViews: OrderLineViewModel[] = [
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
      ];
      
      storeState = {
        orders: {
          ...storeState.orders,
          orderLines: orderLineViews
        }
      }
      const result = OrdersSelectors.getOrderLines(storeState);

      expect(result).toEqual(orderLineViews);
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
