import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of, ReplaySubject } from 'rxjs';

import * as OrdersActions from './orders.actions';
import * as OrdersSelectors from './orders.selectors';
import { OrdersFacade } from './orders.facade';
import { initialState } from './orders.reducer';

import {
  CreateOrdersRequest,
  OrderEmailRequestModel,
  OrderLineResponse,
  OrderResponse,
  OrderStatusEnum,
  Paginated,
  ProjectInfo,
  ResolutionEnum,
} from '@hcworkspace/sxui/orders/model';
import { CivicAddress } from '@hcworkspace/shared/user-interface/mep-civic-address';

describe('OrdersFacade', () => {
  let actions$: ReplaySubject<any>;
  let mockAddress: CivicAddress;
  let mockOrder1, mockOrder2: OrderResponse;
  let mockOrderViews: OrderResponse[];
  let mockOrderLine: OrderLineResponse;
  let mockProjectInfo: ProjectInfo;

  beforeEach(() => {
    mockAddress = {
      address1: 'address-1-test',
      address2: 'address-2-test',
      city: 'city-test',
      country: 'country-test',
      stateProvince: 'state-test',
      postalCode: 'postal-code-test'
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

    mockOrder2 = {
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

    mockOrderViews = [mockOrder1, mockOrder2] as OrderResponse[];

    mockOrderLine = {
      bomLineId: 'bom-line-id-1',
      catalogNumber: 'catalog-number-1',
      componentId: 'component-id-1',
      componentName: 'component-name-1',
      id: 'id-1',
      manufacturerName: 'manufacturer-name-1',
      orderId: 'order-id-1',
      size: 'size-1',
      isDeleted: false,
      requestPricing: {
        currency: 'USD',
        unitPrice: 10,
        uomQuantity: 1,
        quantity: 10,
        totalPrice: 100
      }
    } as OrderLineResponse;

    mockProjectInfo = {
      id: 'test-id',
      name: 'test-name'
    } as ProjectInfo;

    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [OrdersFacade, provideMockStore({ initialState }), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('orderIds$', () => {
    it('should return order header ids', () => {
      const store = TestBed.inject(Store);
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === OrdersSelectors.getOrderIds) {
          return of(['1', '2']);
        }

        return EMPTY;
      });

      const subject = TestBed.inject(OrdersFacade);
      const emits = [];
      subject.orderIds$.subscribe((orderIds) => emits.push(orderIds));

      expect(emits[0]).toEqual(['1', '2']);
    });
  });

  describe('order$', () => {
    it('should return order', () => {
      const store = TestBed.inject(Store);
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === OrdersSelectors.getOrder) {
          return of(mockOrder1);
        }

        return EMPTY;
      });

      const subject = TestBed.inject(OrdersFacade);
      const emits = [];
      subject.order$.subscribe((orderIds) => emits.push(orderIds));

      expect(emits[0]).toEqual(mockOrder1);
    });
  });

  describe('orderSummareis$', () => {
    it('should return orderSummaries', () => {
      const store = TestBed.inject(Store);
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === OrdersSelectors.getOrderSummaries) {
          return of(mockOrderViews);
        }

        return EMPTY;
      });

      const subject = TestBed.inject(OrdersFacade);
      const emits = [];
      subject.orderSummaries$.subscribe((orderViews) => emits.push(orderViews));

      expect(emits[0]).toEqual(mockOrderViews);
    });
  });

  describe('activeOrderLines$', () => {
    it('should return the active order lines', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(OrdersSelectors.getActiveOrderLines, [mockOrderLine]);

      const subject = TestBed.inject(OrdersFacade);
      const emits = [];
      subject.activeOrderLines$.subscribe((orderIds) => emits.push(orderIds));

      expect(emits[0]).toEqual([mockOrderLine]);
    });
  });

  describe('orderLines$', () => {
    it('should return order lines', () => {
      const store = TestBed.inject(Store);
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === OrdersSelectors.getOrderLines) {
          return of(mockOrderLine);
        }

        return EMPTY;
      });

      const subject = TestBed.inject(OrdersFacade);
      const emits = [];
      subject.orderLines$.subscribe((orderIds) => emits.push(orderIds));

      expect(emits[0]).toEqual(mockOrderLine);
    });
  });

  describe('createOrders', () => {
    it('should dispatch an action to create orders', () => {
      const createOrdersRequest = <CreateOrdersRequest>{
        bomId: 'bom-id-1',
        bomName: 'bom-name-1',
        projectId: 'project-id-1',
        projectName: 'project-name-1',
        items: [
          {
            bomLineId: 'bom-line-id-1',
            catalogNumber: 'catlog-number-1',
            componentId: 'component-id-1',
            componentName: 'component-name-1',
            manufacturerName: 'manufacturer-name-1',
            size: 'size-1',
            supplierId: 'supplier-id-1',
            supplierName: 'supplier-name-1',
            requestPricing: {
              currency: 'USD',
              unitPrice: 10,
              uomQuantity: 1,
              quantity: 10
            }
          },
        ],
      };
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(OrdersFacade);
      subject.createOrders(createOrdersRequest);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        OrdersActions.createOrders({
          createOrdersRequest,
        })
      );
    });
  });

  describe('syncOrder', () => {
    it('should dispatch an action to sync order', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(OrdersFacade);
      subject.syncOrder(mockOrder1, [mockOrderLine]);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        OrdersActions.syncOrder({
          order: mockOrder1,
          orderLines: [mockOrderLine],
        })
      );
    });
  });

  describe('deleteOrder', () => {
    it('should dispatch an action to delete order', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(OrdersFacade);
      subject.deleteOrder('1');

      expect(storeMock.dispatch).toHaveBeenCalledWith(OrdersActions.deleteOrder({ id: '1' }));
    });
  });

  describe('isLoadOrderSuccess$', () => {
    it('should capture load order success action', () => {
      const subject = TestBed.inject(OrdersFacade);
      const emits = [];
      subject.isLoadOrderSuccess$.subscribe((success) => emits.push(success));

      actions$.next(OrdersActions.loadOrderSuccess({ orderResponse: mockOrder1, orderLineResponse: { items: [mockOrderLine] } as Paginated<OrderLineResponse> }));

      expect(emits[0]).toEqual(OrdersActions.loadOrderSuccess({ orderResponse: mockOrder1, orderLineResponse: { items: [mockOrderLine] } as Paginated<OrderLineResponse> }));
    });
  });

  describe('isCreateOrdersSuccess$', () => {
    it('should capture create orders success action', () => {
      const subject = TestBed.inject(OrdersFacade);
      const emits = [];
      subject.isCreateOrdersSuccess$.subscribe((success) => emits.push(success));

      actions$.next(OrdersActions.createOrdersSuccess({ orderIds: ['1', '2'] }));

      expect(emits[0]).toEqual(OrdersActions.createOrdersSuccess({ orderIds: ['1', '2'] }));
    });
  });

  describe('isCreateOrdersFailure$', () => {
    it('should capture create orders failure action', () => {
      const subject = TestBed.inject(OrdersFacade);
      const emits = [];
      subject.isCreateOrdersFailure$.subscribe((failure) => emits.push(failure));

      actions$.next(OrdersActions.createOrdersFailure());

      expect(emits[0]).toEqual(OrdersActions.createOrdersFailure());
    });
  });

  describe('isSyncOrderSuccess$', () => {
    it('should capture sync order success action', () => {
      const subject = TestBed.inject(OrdersFacade);
      const emits = [];
      subject.isSyncOrderSuccess$.subscribe((success) => emits.push(success));

      actions$.next(OrdersActions.syncOrderSuccess({ order: mockOrder1 }));

      expect(emits[0]).toEqual(OrdersActions.syncOrderSuccess({ order: mockOrder1 }));
    });
  });

  describe('isSyncOrderFailure$', () => {
    it('should capture sync order failure action', () => {
      const subject = TestBed.inject(OrdersFacade);
      const emits = [];
      const reason = 'Sync order failed';
      subject.isSyncOrderFailure$.subscribe((failure) => emits.push(failure));

      actions$.next(OrdersActions.syncOrderFailure({ reason: reason }));

      expect(emits[0]).toEqual(OrdersActions.syncOrderFailure({ reason: reason }));
    });
  });

  describe('isDeleteOrderSuccess$', () => {
    it('should capture delete order success action', () => {
      const subject = TestBed.inject(OrdersFacade);
      const emits = [];
      subject.isDeleteOrderSuccess$.subscribe((success) => emits.push(success));

      actions$.next(OrdersActions.deleteOrderSuccess({ id: '1' }));

      expect(emits[0]).toEqual(OrdersActions.deleteOrderSuccess({ id: '1' }));
    });
  });

  describe('isDeleteOrderFailure$', () => {
    it('should capture delete order failure action', () => {
      const subject = TestBed.inject(OrdersFacade);
      const emits = [];
      subject.isDeleteOrderFailure$.subscribe((failure) => emits.push(failure));

      actions$.next(OrdersActions.deleteOrderFailure());

      expect(emits[0]).toEqual(OrdersActions.deleteOrderFailure());
    });
  });

  describe('isDeleteOrderLineSuccess$', () => {
    it('should capture delete order line success action', () => {
      const subject = TestBed.inject(OrdersFacade);
      const emits = [];

      subject.isDeleteOrderLineSuccess$.subscribe((success) => emits.push(success));

      actions$.next(OrdersActions.deleteOrderLineSuccess({ orderLineId: '1' }));

      expect(emits[0]).toEqual(OrdersActions.deleteOrderLineSuccess({ orderLineId: '1' }));
    });
  });

  describe('isDeleteOrderLineFailure$', () => {
    it('should capture delete order line failure action', () => {
      const subject = TestBed.inject(OrdersFacade);
      const emits = [];
      const error = "An error occurred";

      subject.isDeleteOrderLineFailure$.subscribe((failure) => emits.push(failure));

      actions$.next(OrdersActions.deleteOrderLineFailure({ errorMessage: error }));

      expect(emits[0]).toEqual(OrdersActions.deleteOrderLineFailure({ errorMessage: error }));
    });
  });

  describe('saveOrder', () => {
    it('should dispatch an action to save order', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(OrdersFacade);
      subject.saveOrder();

      expect(storeMock.dispatch).toHaveBeenCalledWith(OrdersActions.saveOrder());
    });
  });

  describe('isSaveOrderSuccess$', () => {
    it('should capture save order success action', () => {
      const subject = TestBed.inject(OrdersFacade);
      const emits = [];
      subject.isSaveOrderSuccess$.subscribe((success) => emits.push(success));

      actions$.next(OrdersActions.saveOrderSuccess());

      expect(emits[0]).toEqual(OrdersActions.saveOrderSuccess());
    });
  });

  describe('isSaveOrderFailure$', () => {
    it('should capture save order failure action', () => {
      const subject = TestBed.inject(OrdersFacade);
      const emits = [];
      subject.isSaveOrderFailure$.subscribe((failure) => emits.push(failure));

      actions$.next(OrdersActions.saveOrderFailure());

      expect(emits[0]).toEqual(OrdersActions.saveOrderFailure());
    });
  });

  describe('sendOrder', () => {
    it('should dispatch an action to send order', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(OrdersFacade);
      const emailRequest = { subject: 'testSubject' } as OrderEmailRequestModel;

      subject.sendOrder(emailRequest);

      expect(storeMock.dispatch).toHaveBeenCalledWith(OrdersActions.sendOrder({ emailRequest }));
    });
  });

  describe('refreshStatus', () => {
    it('should dispatch an action to refresh order status', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(OrdersFacade);

      subject.refreshStatus();

      expect(storeMock.dispatch).toHaveBeenCalledWith(OrdersActions.refreshStatus());
    });
  });

  describe('isSendOrderSuccess$', () => {
    it('should capture send order success action', () => {
      const subject = TestBed.inject(OrdersFacade);
      const emits = [];
      subject.isSendOrderSuccess$.subscribe((success) => emits.push(success));

      actions$.next(OrdersActions.sendOrderSuccess());

      expect(emits[0]).toEqual(OrdersActions.sendOrderSuccess());
    });
  });

  describe('isSendOrderFailure$', () => {
    it('should capture send order failure action', () => {
      const subject = TestBed.inject(OrdersFacade);
      const emits = [];
      subject.isSendOrderFailure$.subscribe((failure) => emits.push(failure));

      actions$.next(OrdersActions.sendOrderFailure());

      expect(emits[0]).toEqual(OrdersActions.sendOrderFailure());
    });
  });

  describe('isLoadOrder$', () => {
    it('should capture load order action', () => {
      const subject = TestBed.inject(OrdersFacade);
      const emits = [];
      subject.isLoadOrder$.subscribe((action) => emits.push(action));

      actions$.next(OrdersActions.loadOrder({ orderId: '1', pageNumber: 1, pageSize: 100 }));

      expect(emits[0]).toEqual(OrdersActions.loadOrder({ orderId: '1', pageNumber: 1, pageSize: 100 }));
    });
  });

  describe('deleteOrderLine', () => {
    it('should dispatch an action to delete order line', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(OrdersFacade);
      subject.deleteOrderLine('1');

      expect(storeMock.dispatch).toHaveBeenCalledWith(OrdersActions.deleteOrderLine({ orderLineId: '1' }));
    });
  });

  describe('orderSelected', () => {
    it('should dispatch an action to selected order', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(OrdersFacade);
      subject.orderSelected('1');

      expect(storeMock.dispatch).toHaveBeenCalledWith(OrdersActions.orderSelected({ id: '1' }));
    });
  });

  describe('loadOrderSummaries', () => {
    it('should dispatch an action to load order summaries with provided pageNumber and pageSize', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(OrdersFacade);
      subject.loadOrderSummaries(1, 1);

      expect(storeMock.dispatch).toHaveBeenCalledWith(OrdersActions.loadOrderSummaries({ pageNumber: 1, pageSize: 1 }));
    });

    it('should dispatch an action to load order summaries with default pageNumber and pageSize', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(OrdersFacade);
      subject.loadOrderSummaries();

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        OrdersActions.loadOrderSummaries({ pageNumber: 1, pageSize: 100 })
      );
    });
  });

  describe('refreshOrderSummaries', () => {
    it('should dispatch an action to refresh order summaries from state', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(OrdersFacade);
      subject.refreshOrderSummaries();

      expect(storeMock.dispatch).toHaveBeenCalledWith(OrdersActions.refreshOrderSummaries());
    });
  });

  describe('loadOrdersByOrderIds', () => {
    it('should dispatch an action to load orders by order ids', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(OrdersFacade);
      subject.loadOrdersByOrderIds(['1', '2']);

      expect(storeMock.dispatch).toHaveBeenCalledWith(OrdersActions.loadOrdersByOrderIds({ orderIds: ['1', '2'] }));
    });
  });

  describe('loadOrderSummariesByProjectId', () => {
    it('should dispatch an action to load order summaries by projectId with provided projectId, pageNumber and pageSize', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(OrdersFacade);
      subject.loadOrderSummariesByProjectId('1', 1, 1);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        OrdersActions.loadOrderSummariesByProjectId({ projectId: '1', pageNumber: 1, pageSize: 1 })
      );
    });

    it('should dispatch an action to load order summaries by projectId with default projectId, pageNumber and pageSize', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(OrdersFacade);
      subject.loadOrderSummariesByProjectId();

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        OrdersActions.loadOrderSummariesByProjectId({ projectId: '', pageNumber: 1, pageSize: 100 })
      );
    });
  });

  describe('setOrdersBreadcrumbs', () => {
    it('should dispatch an action to set orders breadcrumbs', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(OrdersFacade);
      subject.setOrdersBreadcrumbs([{ name: 'orders', path: '/orders' }]);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        OrdersActions.setOrdersBreadcrumbs({ ordersBreadcrumbs: [{ name: 'orders', path: '/orders' }] })
      );
    });
  });

  describe('deleteOrderLine', () => {
    it('should dispatch an action to delete order line', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(OrdersFacade);
      subject.deleteOrderLine('1');

      expect(storeMock.dispatch).toHaveBeenCalledWith(OrdersActions.deleteOrderLine({ orderLineId: '1' }));
    });
  });

  describe('orderLineQuantityUpdated', () => {
    it('should dispatch an order line updated action to recalculate its total price', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(OrdersFacade);
      subject.orderLineQuantityUpdated('line-id', 2);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        OrdersActions.orderLineQuantityUpdated({
          lineId: 'line-id',
          newQuantity: 2,
        })
      );
    });
  });

  describe('setOrderLinesResolution', () => {
    it('should dispatch an action to set the resolution of order lines', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(OrdersFacade);
      subject.setOrderLinesResolution(['id-1', 'id-2'], ResolutionEnum.Accepted);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        OrdersActions.setOrderLinesResolution({
          linesIds: ['id-1', 'id-2'],
          resolution: ResolutionEnum.Accepted,
        })
      );
    });
  });

  describe('setOrderLineResolution', () => {
    it('should dispatch an action to set the resolution of order line', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(OrdersFacade);
      subject.setOrderLineResolution('id-1', ResolutionEnum.Accepted);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        OrdersActions.setOrderLineResolution({
          lineId: 'id-1',
          resolution: ResolutionEnum.Accepted,
        })
      );
    });
  });

  describe('confirmOrderSuccess', () => {
    it('should dispatch an action to confirm Order Success', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(OrdersFacade);

      subject.confirmOrderSuccess();

      expect(storeMock.dispatch).toHaveBeenCalledWith(OrdersActions.confirmOrderSuccess());
    });
  });

  describe('orderDetailsChanged', () => {
    it('should dispatch an action to order details changed', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(OrdersFacade);

      subject.orderDetailsChanged(mockOrder1);

      expect(storeMock.dispatch).toHaveBeenCalledWith(OrdersActions.orderDetailsChanged({ order: mockOrder1 }));
    });
  });

  describe('orderLinesDetailsChanged', () => {
    it('should dispatch an action to order lines details changed', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(OrdersFacade);

      subject.orderLinesDetailsChanged([mockOrderLine]);

      expect(storeMock.dispatch).toHaveBeenCalledWith(OrdersActions.orderLinesDetailsChanged({ orderLines: [mockOrderLine] }));
    });
  });

  describe('projectInfo$', () => {
    it('should return projectInfo', () => {
      const store = TestBed.inject(Store);
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === OrdersSelectors.getProjectInfo) {
          return of(mockProjectInfo);
        }

        return EMPTY;
      });

      const subject = TestBed.inject(OrdersFacade);
      const emits = [];
      subject.projectInfo$.subscribe((projectInfo) => emits.push(projectInfo));

      expect(emits[0]).toEqual(mockProjectInfo);
    });
  });

  describe('loadProjectInfo', () => {
    it('should dispatch an action to load project info', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(OrdersFacade);
      subject.loadProjectInfo(mockProjectInfo);

      expect(storeMock.dispatch).toHaveBeenCalledWith(OrdersActions.loadProjectInfo(mockProjectInfo));
    });
  });
});
