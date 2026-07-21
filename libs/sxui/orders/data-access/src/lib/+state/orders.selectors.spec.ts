import {
  OrderLineResponse,
  OrderResponse,
  OrderStatusEnum,
  OrderSummaryResponse,
  ProcurementPage,
  ProjectInfo,
  Paginated,
} from '@hcworkspace/sxui/orders/model';
import { OrdersState } from './orders.reducer';
import * as OrdersSelectors from './orders.selectors';
import { CivicAddress } from '@hcworkspace/shared/user-interface/mep-civic-address';

describe('Orders Selectors', () => {
  let storeState: {
    orders: OrdersState;
  };
  let mockAddress: CivicAddress;
  let mockOrder1: OrderResponse;
  let mockOrderSummary1, mockOrderSummary2: OrderSummaryResponse;
  let mockOrderSummaries: ProcurementPage<OrderSummaryResponse>;
  let mockOrderLine: OrderLineResponse;
  let mockProjectInfo: ProjectInfo;

  beforeEach(() => {
    mockAddress = {
      address1: 'address-1-test',
      address2: 'address-2-test',
      city: 'city-test',
      country: 'country-test',
      stateProvince: 'state-test',
      postalCode: 'postal-code-test',
    } as CivicAddress;

    mockOrder1 = {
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

    mockOrderSummary1 = {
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

    mockOrderSummary2 = {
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

    mockOrderSummaries = {
      items: [mockOrderSummary1, mockOrderSummary2],
      itemCount: 2,
      totalPages: 1,
      totalItems: 2,
      pageNumber: 1,
      pageSize: 2,
    } as ProcurementPage<OrderSummaryResponse>;

    mockOrderLine = {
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
    } as OrderLineResponse;

    mockProjectInfo = {
      id: 'test-id',
      name: 'test-name',
    } as ProjectInfo;

    storeState = {
      orders: {
        orderIds: [],
        order: undefined,
        orderSummaries: undefined,
        orderLines: undefined,
        ordersBreadcrumbs: [],
        projectInfo: undefined,
      },
    };
  });

  describe('getOrderIds', () => {
    it('should return the order ids', () => {
      storeState = {
        orders: {
          ...storeState.orders,
          orderIds: ['1', '2'],
        },
      };
      const result = OrdersSelectors.getOrderIds(storeState);

      expect(result).toEqual(['1', '2']);
    });
  });

  describe('getOrder', () => {
    it('should return the order', () => {
      storeState = {
        orders: {
          ...storeState.orders,
          order: mockOrder1,
        },
      };
      const result = OrdersSelectors.getOrder(storeState);

      expect(result).toEqual(mockOrder1);
    });
  });

  describe('getOrderSummaries', () => {
    it('should return the orderSummaries', () => {
      storeState = {
        orders: {
          ...storeState.orders,
          orderSummaries: mockOrderSummaries,
        },
      };

      const result = OrdersSelectors.getOrderSummaries(storeState);
      expect(result).toEqual(mockOrderSummaries);
    });
  });

  describe('getOrderLines', () => {
    it('should return the order lines', () => {
      storeState = {
        orders: {
          ...storeState.orders,
          orderLines: { items: [mockOrderLine] } as Paginated<OrderLineResponse>,
        },
      };
      const result = OrdersSelectors.getOrderLines(storeState);

      expect(result.items[0]).toEqual(mockOrderLine);
    });
  });

  describe('getActiveOrderLines', () => {
    it('should return order lines that have not been deleted', () => {
      const orderLineViews = [
        {
          bomLineId: 'bom-line-id-1',
          catalogNumber: 'catalog-number-1',
          componentId: 'component-id-1',
          componentName: 'componentName-1',
          id: 'id-1',
          manufacturerName: 'manufacturer-1',
          orderId: 'order-id-1',
          size: 'size-1',
          totalCost: 100,
          isDeleted: true,
          requestPricing: {
            currency: 'USD',
            unitPrice: 10,
            uomQuantity: 1,
            quantity: 10,
          },
        },
        {
          bomLineId: 'bom-line-id-2',
          catalogNumber: 'catalog-number-2',
          componentId: 'component-id-2',
          componentName: 'componentName-2',
          id: 'id-2',
          manufacturerName: 'manufacturer-2',
          orderId: 'order-id-1',
          size: 'size-2',
          requestPricing: {
            currency: 'USD',
            unitPrice: 10,
            uomQuantity: 1,
            quantity: 10,
            totalPrice: 200,
          },
        },
      ] as OrderLineResponse[];

      storeState = {
        orders: {
          ...storeState.orders,
          orderLines: { items: orderLineViews } as Paginated<OrderLineResponse>,
        },
      };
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
          ordersBreadcrumbs: [{ name: 'orders', path: '/orders' }],
        },
      };
      const result = OrdersSelectors.getOrdersBreadcrumbs(storeState);

      expect(result).toEqual([{ name: 'orders', path: '/orders' }]);
    });
  });

  describe('getProjectInfo', () => {
    it('should return the projectInfo object', () => {
      storeState = {
        orders: {
          ...storeState.orders,
          projectInfo: mockProjectInfo,
        },
      };
      const result = OrdersSelectors.getProjectInfo(storeState);

      expect(result).toEqual(mockProjectInfo);
    });
  });
});
