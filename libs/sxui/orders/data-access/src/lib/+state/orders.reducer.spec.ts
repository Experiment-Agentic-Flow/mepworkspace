import { CreateOrdersRequest } from '@hcworkspace/sxui/orders/model';
import * as OrdersActions from './orders.actions';
import { OrdersState, initialState, reducer } from './orders.reducer';

describe('Orders Reducer', () => {
  describe('Create Orders', () => {
    it('should clear header id(s) when creating orders', () => {
      const action = OrdersActions.createOrders({ createOrdersRequest: <CreateOrdersRequest>{} });

      const result: OrdersState = reducer({orderHeaderIds: ['1']}, action);

      expect(result.orderHeaderIds).toEqual([]);
    });

    it('should assign header id(s) when creating orders got success', () => {
      const action = OrdersActions.createOrdersSuccess({ orderHeaderIds: ['1', '2'] });

      const result: OrdersState = reducer(initialState, action);

      expect(result.orderHeaderIds).toEqual(['1', '2']);
    });
  });
});
