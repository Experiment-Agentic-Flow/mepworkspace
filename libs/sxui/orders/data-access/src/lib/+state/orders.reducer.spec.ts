import {
  CreateOrdersRequest,
  OrderLineResponse,
  OrderResponse,
  OrderStatusEnum,
  OrderSummaryResponse,
  Paginated,
  ProcurementPage,
  ProgressStatusEnum,
  ProjectInfo,
  ResolutionEnum,
} from '@hcworkspace/sxui/orders/model';
import * as OrdersActions from './orders.actions';
import { OrdersState, initialState, reducer } from './orders.reducer';
import { CivicAddress } from '@hcworkspace/shared/user-interface/mep-civic-address';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';

describe('Orders Reducer', () => {
  const mockAddress = {
    address1: 'address-1-test',
    address2: 'address-2-test',
    city: 'city-test',
    country: 'country-test',
    stateProvince: 'state-test',
    postalCode: 'postal-code-test',
  } as CivicAddress;

  const mockOrder1 = {
    accountNumber: 'account-no-1',
    billing: mockAddress,
    bomName: 'bom-name-1',
    contactEmails: ['contact-email-1'],
    id: 'id-1',
    internalNotes: 'internal-notes-1',
    isDigital: false,
    isEmailToSupplier: false,
    projectName: 'project-name-1',
    number: 'purchase-order-no-1',
    requiredByDate: new Date(),
    delivery: mockAddress,
    status: { value: OrderStatusEnum.Draft },
    supplierName: 'supplier-name-1',
    totalCost: 1000,
    totalQuantity: 10,
  } as OrderResponse;

  const mockOrder2 = {
    accountNumber: 'account-no-2',
    billing: mockAddress,
    bomName: 'bom-name-2',
    contactEmails: ['contact-email-2'],
    id: 'id-2',
    internalNotes: 'internal-notes-2',
    isDigital: false,
    isEmailToSupplier: false,
    projectName: 'project-name-2',
    number: 'purchase-order-no-2',
    requiredByDate: new Date(),
    delivery: mockAddress,
    status: { value: OrderStatusEnum.Draft },
    supplierName: 'supplier-name-2',
    totalCost: 1000,
    totalQuantity: 10,
  } as OrderResponse;

  const mockOrderSummary1 = {
    id: 'id-1',
    number: 'number-1',
    supplier: 'supplier-1',
    projectId: 'projectId-1',
    projectName: 'projectName-1',
    bomId: 'bomId-1',
    bomName: 'bomName-1',
    requiredByDate: new Date(),
    lastModifiedDate: new Date(),
    totalCost: 1,
    totalQuantity: 1,
    status: { value: OrderStatusEnum.Draft },
  } as OrderSummaryResponse;

  const mockOrderSummary2 = {
    id: 'id-2',
    number: 'number-2',
    supplier: 'supplier-2',
    projectId: 'projectId-2',
    projectName: 'projectName-2',
    bomId: 'bomId-2',
    bomName: 'bomName-2',
    requiredByDate: new Date(),
    lastModifiedDate: new Date(),
    totalCost: 2,
    totalQuantity: 2,
    status: { value: OrderStatusEnum.Draft },
  } as OrderSummaryResponse;

  const mockOrderSummaries = {
    items: [mockOrderSummary1, mockOrderSummary2],
    itemCount: 2,
    totalPages: 1,
    totalItems: 2,
    pageNumber: 1,
    pageSize: 2,
  } as ProcurementPage<OrderSummaryResponse>;

  const mockOrderLine = [
    {
      bomLineId: 'bom-line-id-1',
      catalogNumber: 'catalog-number-1',
      componentId: 'component-id-1',
      componentName: 'component-name-1',
      id: 'id-1',
      manufacturerName: 'manufacturer-name-1',
      orderId: 'order-id-1',
      size: 'size-1',
      requestPricing: {
        currency: 'USD',
        unitPrice: 10,
        uomQuantity: 1,
        quantity: 10,
        totalPrice: 100,
      },
    },
  ] as OrderLineResponse[];

  const mockOrderLineResponse = {
    items: mockOrderLine,
    itemCount: 2,
    totalItems: 2,
    totalPages: 1,
    pageNumber: 1,
  } as Paginated<OrderLineResponse>;

  const mockProjectInfo = {
    id: 'test-id',
    name: 'test-name',
  } as ProjectInfo;

  const mockBreadcrumbs = [
    {
      id: 'test-id-1',
      name: 'test-name-1',
      path: 'test-path-1',
    },
    {
      id: 'test-id-2',
      name: 'test-name-2',
      path: 'test-path-2',
    },
  ] as Breadcrumb[];

  describe('Create Orders', () => {
    it('should clear order id(s) when creating orders', () => {
      const action = OrdersActions.createOrders({ createOrdersRequest: <CreateOrdersRequest>{} });

      const result = reducer({ orderIds: ['1'] } as OrdersState, action);

      expect(result.orderIds).toEqual([]);
    });
  });

  describe('Sync Order', () => {
    it('should clear order object when sync order', () => {
      const action = OrdersActions.syncOrder({ order: mockOrder1, orderLines: mockOrderLine });

      const result = reducer({ order: mockOrder1 } as OrdersState, action);

      expect(result.order).toEqual(mockOrder1);
    });

    it('should assign order object when sync order got success', () => {
      const action = OrdersActions.syncOrderSuccess({ order: mockOrder1 });

      const result = reducer(initialState, action);

      expect(result.order.erpSync.status).toBeTruthy();
      expect(result.order.erpSync.status.value).toEqual(ProgressStatusEnum.InProgress);
      expect(result.order.erpSync.syncDateTime).toBeDefined();
    });
  });

  describe('Delete order', () => {
    it('should delete order', () => {
      const action = OrdersActions.deleteOrderSuccess({ id: '1' });

      const result = reducer(
        {
          orderIds: ['1', '2'],
        } as OrdersState,
        action
      );

      expect(result.orderIds).toEqual(['2']);
    });

    it('should clear selected order when delete got success', () => {
      const action = OrdersActions.deleteOrderSuccess({ id: '1' });

      const result = reducer(
        {
          orderIds: ['1', '2'],
          order: {
            id: '1',
          },
        } as OrdersState,
        action
      );

      expect(result.order).toBeUndefined();
    });

    it('should clear selected order lines when delete got success', () => {
      const action = OrdersActions.deleteOrderSuccess({ id: '1' });

      const result = reducer(
        {
          orderIds: ['1', '2'],
          orderLines: {
            items: [
              {
                orderId: '1',
              },
            ],
          } as Paginated<OrderLineResponse>,
        } as OrdersState,
        action
      );

      expect(result.orderLines).toEqual(undefined);
    });
  });

  describe('Delete order line', () => {
    it('should delete order line by order line id', () => {
      const action = OrdersActions.deleteOrderLine({ orderLineId: '1' });

      const result = reducer(
        {
          orderLines: {
            items: [
              {
                id: '1',
                componentName: 'orderLine1',
              },
              {
                id: '2',
                componentName: 'orderLine2',
              },
            ],
          } as Paginated<OrderLineResponse>,
        } as OrdersState,
        action
      );

      expect(result.orderLines.items).toEqual([{ id: '2', componentName: 'orderLine2' }] as OrderLineResponse[]);
    });
  });

  describe('Load Order', () => {
    it('should clear order and order lines when load an order', () => {
      const action = OrdersActions.loadOrder({ orderId: '1', pageNumber: 1, pageSize: 100 });

      const result = reducer(
        <OrdersState>{
          order: mockOrder1,
          orderLines: { items: mockOrderLine } as Paginated<OrderLineResponse>,
        },
        action
      );

      expect(result.order).toBeUndefined();
      expect(result.orderLines).toBeUndefined();
    });

    it('should assign order and order lines when load order got success', () => {
      const action = OrdersActions.loadOrderSuccess({
        orderResponse: mockOrder1,
        orderLineResponse: mockOrderLineResponse,
      });

      const result = reducer(initialState, action);

      expect(result.order).toEqual(mockOrder1);
      expect(result.orderLines).toEqual(mockOrderLineResponse);
    });
  });

  describe('Load Order Summaries', () => {
    it('should assign list of orderSummaries when load orderSummaries got succss', () => {
      const action = OrdersActions.loadOrderSummariesSuccess({ orderSummaries: mockOrderSummaries });
      const result = reducer(initialState, action);

      expect(result.orderSummaries).toEqual(mockOrderSummaries);
    });

    it('should assign empty list of orderSummaries when load orderSummaries return undefined', () => {
      const action = OrdersActions.loadOrderSummariesSuccess({ orderSummaries: undefined });
      const result = reducer(initialState, action);

      expect(result.orderSummaries).toBeTruthy();
      expect(result.orderSummaries.items).toEqual([]);
    });
  });

  describe('Refresh Order Summaries', () => {
    it('should clear list of orderSummries when regresh action was called', () => {
      const action = OrdersActions.refreshOrderSummaries();

      const result = reducer(
        <OrdersState>{
          orderSummaries: mockOrderSummaries,
        },
        action
      );

      expect(result.orderSummaries).toEqual(undefined);
    });
  });

  describe('Load Orders By OrderIds', () => {
    it('should assign order id(s) when load multiple orders', () => {
      const action = OrdersActions.loadOrdersByOrderIds({ orderIds: ['1', '2'] });

      const result = reducer(initialState, action);

      expect(result.orderIds).toEqual(['1', '2']);
    });
  });

  describe('Set Orders Breadcrumbs', () => {
    it('should set orders breadcrumbs', () => {
      const action = OrdersActions.setOrdersBreadcrumbs({ ordersBreadcrumbs: [{ name: 'orders', path: '/orders' }] });

      const result = reducer(initialState, action);

      expect(result.ordersBreadcrumbs).toEqual([{ name: 'orders', path: '/orders' }]);
    });
  });

  describe('Add New Breadcrumb', () => {
    it('should add new breadcrumb', () => {
      const action = OrdersActions.addNewBreadcrumb({
        orderBreadcrumb: { id: 'orders', name: 'orders', path: '/orders' },
      });

      const originalState = { ...initialState, ordersBreadcrumbs: mockBreadcrumbs };
      const result = reducer(originalState, action);

      expect(result.ordersBreadcrumbs.length).toEqual(3);
    });

    it("should not add new breadcrumb if it's already last", () => {
      const action = OrdersActions.addNewBreadcrumb({
        orderBreadcrumb: { id: 'test-id-2', name: 'test-name-2', path: 'test-path-2' },
      });

      const originalState = { ...initialState, ordersBreadcrumbs: mockBreadcrumbs };
      const result = reducer(originalState, action);

      expect(result.ordersBreadcrumbs.length).toEqual(2);
    });
  });

  describe('Orders Breadcrumbs Changed', () => {
    it('should change breadcrumbs', () => {
      const action = OrdersActions.ordersBreadcrumbsChanged({ index: 0 });

      const originalState = { ...initialState, ordersBreadcrumbs: mockBreadcrumbs };
      const result = reducer(originalState, action);

      expect(result.ordersBreadcrumbs.length).toEqual(1);
    });
  });

  describe('Order Line Quantity Updated', () => {
    it('should update the line quantity when recalculation was successful', () => {
      const action = OrdersActions.orderLineRecalculateSuccess({
        lineId: 'id-1',
        newQuantity: 2,
        newTotalCost: 123,
      });

      const originalState = { ...initialState, orderLines: mockOrderLineResponse };
      const result = reducer(originalState, action);

      expect(result.orderLines.items[0].requestPricing.quantity).toEqual(2);
    });

    it('should update recalculated total cost when recalculation was successful', () => {
      const action = OrdersActions.orderLineRecalculateSuccess({
        lineId: 'id-1',
        newQuantity: 2,
        newTotalCost: 123,
      });

      const originalState = { ...initialState, orderLines: mockOrderLineResponse };
      const result = reducer(originalState, action);

      expect(result.orderLines.items[0].requestPricing.totalPrice).toEqual(123);
    });

    it('should revert the line quantity to its old value when recalculation has failed', () => {
      const action = OrdersActions.orderLineRecalculateFailure({ lineId: 'id-1', oldQuantity: 1 });

      const originalState = { ...initialState, orderLines: mockOrderLineResponse };
      const result = reducer(originalState, action);

      expect(result.orderLines.items[0].requestPricing.quantity).toEqual(1);
    });
  });

  describe('Save order success', () => {
    it('should remove all items with isDeleted true when save order success', () => {
      const action = OrdersActions.saveOrderSuccess();

      const result = reducer(
        {
          orderLines: { items: [{ id: '1' }, { id: '2', isDeleted: true }] },
        } as OrdersState,
        action
      );

      expect(result.orderLines.items).toEqual([{ id: '1' }] as OrderLineResponse[]);
    });
  });

  describe('Send order success', () => {
    it('should remove all items with isDeleted true when send order success', () => {
      const action = OrdersActions.sendOrderSuccess();

      const result = reducer(
        {
          order: {
            status: { value: OrderStatusEnum.Draft },
          } as OrderResponse,
          orderLines: { items: [{ id: '1' }, { id: '2', isDeleted: true }] },
        } as OrdersState,
        action
      );

      expect(result.orderLines.items[0]).toEqual({ id: '1' } as OrderLineResponse);
    });

    it('should set the status of the order on "submitted" if the previous status was "draft"', () => {
      const action = OrdersActions.sendOrderSuccess();

      const result = reducer(
        {
          order: {
            status: { value: OrderStatusEnum.Draft },
          } as OrderResponse,
          orderLines: { items: [{ id: '1' }, { id: '2' }] },
        } as OrdersState,
        action
      );

      expect(result.order.status.value).toEqual(OrderStatusEnum.Submitted);
    });

    it('should not change the status of the order if the previous status was not "draft"', () => {
      const action = OrdersActions.sendOrderSuccess();

      const result = reducer(
        {
          order: {
            status: { value: OrderStatusEnum.Ordered },
          } as OrderResponse,
          orderLines: { items: [{ id: '1' }, { id: '2' }] },
        } as OrdersState,
        action
      );

      expect(result.order.status.value).toEqual(OrderStatusEnum.Ordered);
    });
  });

  describe('Refresh Status', () => {
    const orderLines = [
      {
        id: 'id-1',
        requestPricing: {
          quantity: 10,
          totalPrice: 100,
        },
      },
      {
        id: 'id-2',
        requestPricing: {
          quantity: 10,
          totalPrice: 100,
        },
      },
      {
        id: 'id-3',
        requestPricing: {
          quantity: 10,
          totalPrice: 100,
        },
      },
      {
        id: 'id-4',
        requestPricing: {
          quantity: 10,
          totalPrice: 100,
        },
      },
      {
        id: 'id-5',
        requestPricing: {
          quantity: 10,
          totalPrice: 100,
        },
      },
      {
        id: 'id-6',
        requestPricing: {
          quantity: 10,
          totalPrice: 100,
        },
      },
      {
        id: 'id-7',
        requestPricing: {
          quantity: 10,
          totalPrice: 100,
        },
      },
    ] as OrderLineResponse[];

    it('should set the status of the order to changes pending', () => {
      const action = OrdersActions.refreshStatus();

      const result = reducer(
        {
          order: {
            status: { value: OrderStatusEnum.Submitted },
          } as OrderResponse,
          orderLines: { items: orderLines },
        } as OrdersState,
        action
      );

      expect(result.order.status.value).toEqual(OrderStatusEnum.ChangesPending);
    });

    it('should set the supplier quantity and supplier price for the first item in line the same as its submitted price and quantity', () => {
      const action = OrdersActions.refreshStatus();

      const originalState = { ...initialState, orderLines: { items: orderLines } as Paginated<OrderLineResponse> };
      const result = reducer(originalState, action);

      expect(result.orderLines.items[0].supplierQuantity).toEqual(10);
      expect(result.orderLines.items[0].supplierPrice).toEqual(100);
    });

    it('should set the supplier quantity to zero and supplier price for the second item in line the same as its submitted price', () => {
      const action = OrdersActions.refreshStatus();

      const originalState = { ...initialState, orderLines: { items: orderLines } as Paginated<OrderLineResponse> };
      const result = reducer(originalState, action);

      expect(result.orderLines.items[1].supplierQuantity).toEqual(0);
      expect(result.orderLines.items[1].supplierPrice).toEqual(100);
    });

    it('should set the supplier price lower with one unit than submitted price and supplier quantity for the third item in line the same as its submitted quantity', () => {
      const action = OrdersActions.refreshStatus();

      const originalState = { ...initialState, orderLines: { items: orderLines } as Paginated<OrderLineResponse> };
      const result = reducer(originalState, action);

      expect(result.orderLines.items[2].supplierQuantity).toEqual(10);
      expect(result.orderLines.items[2].supplierPrice).toEqual(99);
    });

    it('should set the supplier quantity lower with one unit than submitted quantity and supplier price for the fourth item in line the same as its submitted price', () => {
      const action = OrdersActions.refreshStatus();

      const originalState = { ...initialState, orderLines: { items: orderLines } as Paginated<OrderLineResponse> };
      const result = reducer(originalState, action);

      expect(result.orderLines.items[3].supplierQuantity).toEqual(9);
      expect(result.orderLines.items[3].supplierPrice).toEqual(100);
    });

    it('should set the supplier quantity and supplier price lower with one unit than submitted price and quantity for the fifth item in line', () => {
      const action = OrdersActions.refreshStatus();

      const originalState = { ...initialState, orderLines: { items: orderLines } as Paginated<OrderLineResponse> };
      const result = reducer(originalState, action);

      expect(result.orderLines.items[4].supplierQuantity).toEqual(9);
      expect(result.orderLines.items[4].supplierPrice).toEqual(99);
    });

    it('should set the supplier quantity and supplier price for the fifth and subsequent items in line the same as its submitted price and quantity', () => {
      const action = OrdersActions.refreshStatus();

      const originalState = { ...initialState, orderLines: { items: orderLines } as Paginated<OrderLineResponse> };
      const result = reducer(originalState, action);

      result.orderLines.items.slice(5).forEach((line) => {
        expect(line.supplierQuantity).toEqual(10);
        expect(line.supplierPrice).toEqual(100);
      });
    });
  });

  describe('Set Order Lines Resolution', () => {
    it('should set the resolution to order lines given by linesIds', () => {
      const orderLines = [
        {
          id: 'id-1',
          requestPricing: {
            quantity: 10,
            totalPrice: 100,
          },
        },
        {
          id: 'id-2',
          requestPricing: {
            quantity: 10,
            totalPrice: 100,
          },
        },
        {
          id: 'id-3',
          requestPricing: {
            quantity: 10,
            totalPrice: 100,
          },
        },
      ] as OrderLineResponse[];

      const action = OrdersActions.setOrderLinesResolution({
        linesIds: ['id-1', 'id-2'],
        resolution: ResolutionEnum.Accepted,
      });

      const originalState = { ...initialState, orderLines: { items: orderLines } as Paginated<OrderLineResponse> };
      const result = reducer(originalState, action);

      expect(result.orderLines.items[0].resolution).toEqual(ResolutionEnum.Accepted);
      expect(result.orderLines.items[1].resolution).toEqual(ResolutionEnum.Accepted);
      expect(result.orderLines.items[2].resolution).toBeUndefined();
    });
  });

  describe('Set Order Line Resolution', () => {
    it('should set the resolution to order line given by lineId', () => {
      const orderLines = [
        {
          id: 'id-1',
          requestPricing: {
            quantity: 10,
            totalPrice: 100,
          },
        },
      ] as OrderLineResponse[];

      const action = OrdersActions.setOrderLineResolution({
        lineId: 'id-1',
        resolution: ResolutionEnum.Accepted,
      });

      const originalState = { ...initialState, orderLines: { items: orderLines } as Paginated<OrderLineResponse> };
      const result = reducer(originalState, action);

      expect(result.orderLines.items[0].resolution).toEqual(ResolutionEnum.Accepted);
    });
  });

  describe('confirm Order Success', () => {
    it('should set the status of the order to resubmited', () => {
      const action = OrdersActions.confirmOrderSuccess();

      const result = reducer(
        {
          order: {
            status: { value: OrderStatusEnum.Submitted },
          } as OrderResponse,
          orderLines: { items: [{ id: '1' }, { id: '2' }] },
        } as OrdersState,
        action
      );

      expect(result.order.status.value).toEqual(OrderStatusEnum.Resubmitted);
    });
  });

  describe('Order Details Changed', () => {
    it('should change the order details', () => {
      const action = OrdersActions.orderDetailsChanged({ order: mockOrder2 });

      const result = reducer(
        {
          order: mockOrder1,
        } as OrdersState,
        action
      );

      expect(result.order).toEqual(mockOrder2);
    });
  });

  describe('Order Lines Details Changed', () => {
    it('should change the order lines details', () => {
      const action = OrdersActions.orderLinesDetailsChanged({ orderLines: mockOrderLineResponse.items });

      const result = reducer(
        {
          orderLines: mockOrderLineResponse,
        } as OrdersState,
        action
      );

      expect(result.orderLines).toEqual(mockOrderLineResponse);
    });
  });

  describe('Load Project Info', () => {
    it('should assign projectInfo when load projectInfo got succss', () => {
      const action = OrdersActions.loadProjectInfo(mockProjectInfo);
      const result = reducer(initialState, action);

      expect(result.projectInfo).toEqual(mockProjectInfo);
    });
  });
});
