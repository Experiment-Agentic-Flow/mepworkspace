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

  it('should return sync order action', () => {
    expect(OrdersActions.syncOrder.type).toEqual('[Orders] Sync Order');
  });

  it('should return sync order success action', () => {
    expect(OrdersActions.syncOrderSuccess.type).toEqual('[Orders] Sync Order Success');
  });

  it('should return sync order failure action', () => {
    expect(OrdersActions.syncOrderFailure.type).toEqual('[Orders] Sync Order Failure');
  });

  it('should return delete order action', () => {
    expect(OrdersActions.deleteOrder.type).toEqual('[Orders] Delete Order');
  });

  it('should return delete order success action', () => {
    expect(OrdersActions.deleteOrderSuccess.type).toEqual('[Orders] Delete Order Success');
  });

  it('should return delete orders failure action', () => {
    expect(OrdersActions.deleteOrderFailure.type).toEqual('[Orders] Delete Order Failure');
  });

  it('should return save order action', () => {
    expect(OrdersActions.saveOrder.type).toEqual('[Orders] Save Order');
  });

  it('should return save order success action', () => {
    expect(OrdersActions.saveOrderSuccess.type).toEqual('[Orders] Save Order Success');
  });

  it('should return save orders failure action', () => {
    expect(OrdersActions.saveOrderFailure.type).toEqual('[Orders] Save Order Failure');
  });

  it('should return load order action', () => {
    expect(OrdersActions.loadOrder.type).toEqual('[Orders] Load Order');
  });

  it('should return load order success action', () => {
    expect(OrdersActions.loadOrderSuccess.type).toEqual('[Orders] Load Order Success');
  });

  it('should return load order failure action', () => {
    expect(OrdersActions.loadOrderFailure.type).toEqual('[Orders] Load Order Failure');
  });

  it('should return load order summaries action', () => {
    expect(OrdersActions.loadOrderSummaries.type).toEqual('[Orders] Load Order Summaries');
  })

  it('should return load order summaries success action', () => {
    expect(OrdersActions.loadOrderSummariesSuccess.type).toEqual('[Orders] Load Order Summaries Success');
  });

  it('should return load order summaries failure action', () => {
    expect(OrdersActions.loadOrderSummariesFailure.type).toEqual('[Orders] Load Order Summaries Failure');
  });

  it('should return load orders by order ids action', () => {
    expect(OrdersActions.loadOrdersByOrderIds.type).toEqual('[Orders] Load Orders By Order Ids');
  });

  it('should return load order summaries by projectId action', () => {
    expect(OrdersActions.loadOrderSummariesByProjectId.type).toEqual('[Orders] Load Order Summaries By ProjectId');
  });

  it('should return load order summaries by projectId success action', () => {
    expect(OrdersActions.loadOrderSummariesByProjectIdSuccess.type).toEqual('[Orders] Load Order Summaries By ProjectId Success');
  });

  it('should return load order summaries by projectId failure action', () => {
    expect(OrdersActions.loadOrderSummariesByProjectIdFailure.type).toEqual('[Orders] Load Order Summaries By ProjectId Failure');
  });

  it('should return load project info action', () => {
    expect(OrdersActions.loadProjectInfo.type).toEqual('[Orders] Load Project Info');
  });

  it('should return order selected action', () => {
    expect(OrdersActions.orderSelected.type).toEqual('[Orders] Order Selected');
  });

  it('should return set orders breadcrumbs action', () => {
    expect(OrdersActions.setOrdersBreadcrumbs.type).toEqual('[Orders] Set Orders BreadCrumbs');
  });

  it('should return delete orderline action', () => {
    expect(OrdersActions.deleteOrderLine.type).toEqual('[Orders] Delete Order Line');
  });

  it('should return delete orderline success action', () => {
    expect(OrdersActions.deleteOrderLineSuccess.type).toEqual('[Orders] Delete Order Line Success');
  });

  it('should return delete orderline failure action', () => {
    expect(OrdersActions.deleteOrderLineFailure.type).toEqual('[Orders] Delete Order Line Failure');
  });

  it('should return order line updated action', () => {
    expect(OrdersActions.orderLineQuantityUpdated.type).toEqual('[Orders] Order Line Qty Updated');
  });

  it('should return order line recalculation success action', () => {
    expect(OrdersActions.orderLineRecalculateSuccess.type).toEqual('[Orders] Order Line Recalculated');
  });

  it('should return order line recalculation failure action', () => {
    expect(OrdersActions.orderLineRecalculateFailure.type).toEqual('[Orders] Order Line Recalculation Failure');
  });

  it('should return set order lines resolution action', () => {
    expect(OrdersActions.setOrderLinesResolution.type).toEqual('[Orders] Set Order Lines Resolution');
  });

  it('should return set order line resolution action', () => {
    expect(OrdersActions.setOrderLineResolution.type).toEqual('[Orders] Set Order Line Resolution');
  });

  it('should return Confirm Order Success action', () => {
    expect(OrdersActions.confirmOrderSuccess.type).toEqual('[Orders] Confirm Order Success');
  });

  it('should return Order Details Changed action', () => {
    expect(OrdersActions.orderDetailsChanged.type).toEqual('[Orders] Order Details Changed');
  });

  it('should return Order Lines Details Changed action', () => {
    expect(OrdersActions.orderLinesDetailsChanged.type).toEqual('[Orders] Order Lines Details Changed');
  });

  it('should return save order lines action', () => {
    expect(OrdersActions.saveOrderLines.type).toEqual('[Orders] Save Order Lines');
  });

  it('should return save order lines success action', () => {
    expect(OrdersActions.saveOrderLinesSuccess.type).toEqual('[Orders] Save Order Lines Success');
  });

  it('should return save orders lines failure action', () => {
    expect(OrdersActions.saveOrderLinesFailure.type).toEqual('[Orders] Save Order Lines Failure');
  });

  it('should return refresh order summaries action', () => {
    expect(OrdersActions.refreshOrderSummaries.type).toEqual('[Orders] Refresh Order Summaries');
  });
});
