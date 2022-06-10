import { OrdersState } from './orders.reducer';
import * as OrdersSelectors from './orders.selectors';

describe('Orders Selectors', () => {
  let storeState: {
    orders: OrdersState;
  };
  beforeEach(() => {
    storeState = {
      orders: {
        orderHeaderIds: [],
      },
    };
  });

  describe('getOrderHeaderIds', () => {
    it('should return the order header ids', () => {
      storeState = {
        orders: {
          orderHeaderIds: ['1', '2']
        }
      }
      const result = OrdersSelectors.getOrderHeaderIds(storeState);

      expect(result).toEqual(['1', '2']);
    });
  });
});
