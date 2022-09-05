import {
  CreateOrdersRequest,
  OrderLineViewModel,
  OrderStatusEnum,
  OrderViewModel,
} from '@hcworkspace/sxui/orders/model';
import * as OrdersActions from './orders.actions';
import { OrdersState, initialState, reducer } from './orders.reducer';

describe('Orders Reducer', () => {
  describe('Create Orders', () => {
    it('should clear order id(s) when creating orders', () => {
      const action = OrdersActions.createOrders({ createOrdersRequest: <CreateOrdersRequest>{} });

      const result = reducer(<OrdersState>{ orderIds: ['1'] }, action);

      expect(result.orderIds).toEqual([]);
    });

    it('should assign order id(s) when creating orders got success', () => {
      const action = OrdersActions.createOrdersSuccess({ orderIds: ['1', '2'] });

      const result = reducer(initialState, action);

      expect(result.orderIds).toEqual(['1', '2']);
    });
  });

  describe('Delete order', () => {
    it('should delete order', () => {
      const action = OrdersActions.deleteOrderSuccess({ id: '1' });

      const result = reducer(
        <OrdersState>{
          orderIds: ['1', '2'],
        },
        action
      );

      expect(result.orderIds).toEqual(['2']);
    });

    it('should clear selected order when delete got success', () => {
      const action = OrdersActions.deleteOrderSuccess({ id: '1' });

      const result = reducer(
        <OrdersState>{
          orderIds: ['1', '2'],
          order: <OrderViewModel>{
            id: '1',
          },
        },
        action
      );

      expect(result.order).toBeUndefined();
    });

    it('should clear selected order lines when delete got success', () => {
      const action = OrdersActions.deleteOrderSuccess({ id: '1' });

      const result = reducer(
        <OrdersState>{
          orderIds: ['1', '2'],
          orderLines: [
            <OrderLineViewModel>{
              orderId: '1',
            },
          ],
        },
        action
      );

      expect(result.orderLines).toEqual([]);
    });
  });

  describe('Delete order line', () => {
    it('should delete order line by order line id', () => {
      const action = OrdersActions.deleteOrderLine({ id: '1' });

      const result = reducer(
        <OrdersState>{
          orderLines: [
            <OrderLineViewModel>{
              id: '1',
            },
            <OrderLineViewModel>{ id: '2' },
          ],
        },
        action
      );

      expect(result.orderLines).toEqual([<OrderLineViewModel>{ id: '2' }]);
    });
  });

  describe('Load Order', () => {
    it('should clear order and order lines when load an order', () => {
      const action = OrdersActions.loadOrder({ id: '1' });

      const result = reducer(
        <OrdersState>{
          order: {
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
          },
          orderLines: [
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
          ],
        },
        action
      );

      expect(result.order).toBeUndefined();
      expect(result.orderLines).toEqual([]);
    });

    it('should assign order and order lines when load order got success', () => {
      const orderView: OrderViewModel = {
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
        totalOrderQuantity: 10,
      };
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
      const action = OrdersActions.loadOrderSuccess({ orderView, orderLineViews });

      const result = reducer(initialState, action);

      expect(result.order).toEqual(orderView);
      expect(result.orderLines).toEqual(orderLineViews);
    });
  });

  describe('Set Orders Breadcrumbs', () => {
    it('should set orders breadcrumbs', () => {
      const action = OrdersActions.setOrdersBreadcrumbs({ ordersBreadcrumbs: [{ name: 'orders', path: '/orders' }] });

      const result = reducer(initialState, action);

      expect(result.ordersBreadcrumbs).toEqual([{ name: 'orders', path: '/orders' }]);
    });
  });

  describe('Delete order line', () => {
    it('should delect order line by order line id', () => {
      const action = OrdersActions.deleteOrderLine({ id: '1' });

      const result = reducer(
        <OrdersState>{
          orderLines: [
            <OrderLineViewModel>{
              id: '1',
            },
            <OrderLineViewModel>{ id: '2' },
          ],
        },
        action
      );

      expect(result.orderLines).toEqual([<OrderLineViewModel>{ id: '2' }]);
    });
  });

  describe('Order Line Quantity Updated', () => {
    it('should update the line quantity & recalculated total price when recalculation was successful', () => {
      const orderLines: OrderLineViewModel[] = <any>[
        {
          id: 'id-1',
          quantity: 1,
          totalPrice: 1,
          unitPrice: 10,
          uom: 1,
        },
      ];
      const action = OrdersActions.orderLineRecalculateSuccess({
        lineId: 'id-1',
        newQuantity: 2,
        newTotalPrice: 123,
      });

      const originalState = { ...initialState, orderLines: orderLines };
      const result = reducer(originalState, action);

      expect(result.orderLines[0].quantity).toEqual(2);
      expect(result.orderLines[0].totalPrice).toEqual(123);
    });

    it('should revert the line quantity to its old value when recalculation has failed', () => {
      const orderLines: OrderLineViewModel[] = <any>[
        {
          id: 'id-1',
          quantity: 2,
          totalPrice: 1,
          unitPrice: 10,
          uom: 1,
        },
      ];
      const action = OrdersActions.orderLineRecalculateFailure({ lineId: 'id-1', oldQuantity: 1 });

      const originalState = { ...initialState, orderLines: orderLines };
      const result = reducer(originalState, action);

      expect(result.orderLines[0].quantity).toEqual(1);
    });
  });
});
