import * as OrdersActions from './orders.actions';

describe('Orders Actions', () => {
  it('should return create orders action', () => {
    expect(OrdersActions.createOrders.type).toEqual('[Orders] Create Orders');
  });

  it('should return create orders success action', () => {
    expect(OrdersActions.createOrdersSuccess.type).toEqual('[Orders] Create Orders Success');
  });

  it('should return create orders failure action', () => {
    expect(OrdersActions.createOrdersFailure.type).toEqual('[Orders] Create Orders Failure');
  });
});
