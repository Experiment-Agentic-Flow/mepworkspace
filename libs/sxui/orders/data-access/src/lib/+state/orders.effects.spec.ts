import { SyncOrderService } from './../services/sync-order.service';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { BehaviorSubject, EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { MockService } from 'ng-mocks';
import { OrdersEffects } from './orders.effects';
import * as OrdersActions from './orders.actions';
import {
  CreateOrdersRequest,
  OrderEmailRequestModel,
  CreateOrderResponse,
  OrderStatusEnum,
  OrderSummaryResponse,
  OrderResponse,
  OrderLineResponse,
  BatchResponse,
  ResolutionEnum,
  ProcurementPage,
  Paginated,
} from '@hcworkspace/sxui/orders/model';
import { TranslocoService } from '@ngneat/transloco';
import { OrdersFacade } from './orders.facade';
import { OrderService } from '../services/order.service';
import { StateService } from '../application-services/state.service';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { CivicAddress } from '@hcworkspace/shared/user-interface/mep-civic-address';

describe('OrdersEffects', () => {
  let actions$: ReplaySubject<any>;
  let mockAddress: CivicAddress;
  let mockOrder: OrderResponse;
  let mockOrderSummary1, mockOrderSummary2: OrderSummaryResponse;
  let mockOrderSummaries: ProcurementPage<OrderSummaryResponse>;
  let mockOrderLine: OrderLineResponse;
  let mockOrderLineResponse: Paginated<OrderLineResponse>;
  let mocksSessionToken: SessionToken;
  let mockCreateOrderResponse: CreateOrderResponse;
  let batchResponseMock: BatchResponse;

  beforeEach(() => {
    mockAddress = {
      address1: 'address-1-test',
      address2: 'address-2-test',
      city: 'city-test',
      country: 'country-test',
      stateProvince: 'state-test',
      postalCode: 'postal-code-test'
    } as CivicAddress;

    mockOrder = {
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
      status: { value: OrderStatusEnum.Draft }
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
      status: { value: OrderStatusEnum.Draft }
    } as OrderSummaryResponse;

    mockOrderSummaries = {
      items: [mockOrderSummary1, mockOrderSummary2],
      itemCount: 2,
      totalPages: 1,
      totalItems: 2,
      pageNumber: 1,
      pageSize: 2
    } as ProcurementPage<OrderSummaryResponse>;

    mockOrderLine = {
      bomLineId: 'bom-line-id-1',
      catalogNumber: 'catalog-number-1',
      componentId: 'component-id-1',
      catalog: "catalog-1",
      componentName: 'component-name-1',
      id: 'id-1',
      manufacturerName: 'manufacturer-name-1',
      orderId: 'order-id-1',
      size: 'size-1',
      resolution: ResolutionEnum.Accepted,
      requestPricing: {
        currency: 'USD',
        unitPrice: 10,
        uomQuantity: 1,
        quantity: 10,
        totalPrice: 100
      }
    } as OrderLineResponse;

    mockOrderLineResponse = {
      items: [ mockOrderLine ],
      itemCount: 2,
      totalItems: 2,
      totalPages: 1,
      pageNumber: 1
    } as Paginated<OrderLineResponse>;

    mocksSessionToken = {
      uuid: 'uuid-test',
      name: 'name-test',
      email: 'email-test'
    } as SessionToken;

    mockCreateOrderResponse = {
      orderIds: [
        'orderId-1',
        'orderId-2'
      ]
    } as CreateOrderResponse;

    batchResponseMock = {
      requestCount: 1,
      missingCount: 0,
      itemCount: 1,
      items: []
    } as BatchResponse;

    const orderServiceStub = MockService(OrderService, {
      createOrders: () => EMPTY,
      getOrderById: () => EMPTY,
      getOrderSummaries: () => EMPTY,
      getOrderLinesByOrderId: () => EMPTY,
      calculateOrderLineTotalPrice: () => EMPTY,
      deleteOrder: () => EMPTY,
      updateOrder: () => EMPTY,
      sendOrder: () => EMPTY
    });

    const syncOrderServiceStub = MockService(SyncOrderService, {
      syncOrder: () => EMPTY
    });

    const stateServiceStub = MockService(StateService, {
      sessionToken$: EMPTY
    });

    const translocoServiceStub: TranslocoService = <any>{
      translate() {},
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };
    const ordersFacade = {
      order$: EMPTY,
      orderLines$: EMPTY,
    };

    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [
        OrdersEffects,
        { provide: OrderService, useFactory: () => orderServiceStub },
        { provide: SyncOrderService, useFactory: () => syncOrderServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: OrdersFacade, useFactory: () => ordersFacade },
        provideMockActions(() => actions$),
      ],
    });
  });

  describe('createOrders$', () => {
    it('should return an action when create order got success', () => {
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
            catalog: 'catalog-1',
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
      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'createOrders').and.returnValue(of(mockCreateOrderResponse));
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.createOrders$.subscribe((result) => emits.push(result));

      actions$.next(
        OrdersActions.createOrders({
          createOrdersRequest,
        })
      );

      expect(emits[0]).toEqual(OrdersActions.createOrdersSuccess({ orderIds: ['orderId-1', 'orderId-2'] }));
      expect(orderService.createOrders).toHaveBeenCalledWith(createOrdersRequest);
    });

    it('should return an action when create order got failure', () => {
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
            catalog: 'catalog-1',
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
      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'createOrders').and.returnValue(throwError('error'));
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.createOrders$.subscribe((result) => emits.push(result));

      actions$.next(
        OrdersActions.createOrders({
          createOrdersRequest,
        })
      );

      expect(emits[0]).toEqual(OrdersActions.createOrdersFailure());
    });
  });

  describe('createOrdersSuccess$', () => {
    it('should load orders when create order got success', () => {
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.createOrdersSuccess$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.createOrdersSuccess({ orderIds: ['1', '2'] }));

      expect(emits[0]).toEqual(OrdersActions.loadOrdersByOrderIds({ orderIds: ['1', '2'] }));
    });
  });

  describe('createOrdersSuccess$', () => {
    it('should load first order when load multiple orders', () => {
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.loadOrdersByOrderIds$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.loadOrdersByOrderIds({ orderIds: ['1', '2'] }));

      expect(emits[0]).toEqual(OrdersActions.loadOrder({ orderId: '1' }));
    });
  });

  describe('syncOrder$', () => {
    it('should return an action when sync order got success', () => {
      const syncOrderService = TestBed.inject(SyncOrderService);
      spyOn(syncOrderService, 'syncOrder').and.returnValue(of('1'));
      const stateService = TestBed.inject(StateService);
      stateService.sessionToken$ = new BehaviorSubject(mocksSessionToken).asObservable();
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.syncOrder$.subscribe((result) => emits.push(result));

      actions$.next(
        OrdersActions.syncOrder({
          order: mockOrder,
          orderLines: [mockOrderLine]
        })
      );

      expect(emits[0]).toEqual(OrdersActions.syncOrderSuccess({ order: mockOrder }));
    });

    it('should return an action when sync order got failure', () => {
      const syncOrderService = TestBed.inject(SyncOrderService);
      const error = {
        error: {
          errors: {
            'error': ["Sync order failed because 'Identifier' is incorrect"]
          }
        }
      } as any;

      spyOn(syncOrderService, 'syncOrder').and.returnValue(throwError(error));
      const stateService = TestBed.inject(StateService);
      stateService.sessionToken$ = new BehaviorSubject(mocksSessionToken).asObservable();
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.syncOrder$.subscribe((result) => emits.push(result));

      actions$.next(
        OrdersActions.syncOrder({
          order: mockOrder,
          orderLines: [mockOrderLine]
        })
      );

      expect(emits[0]).toEqual(OrdersActions.syncOrderFailure({ reason: "Sync order failed because 'Catalog Number' is incorrect" }));
    });
  });

  describe('syncOrderSuccess$', () => {
    it('should save and load order when sync order got success', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = new BehaviorSubject(mockOrder).asObservable();
      const effects = TestBed.inject(OrdersEffects);

      const emits = [];

      effects.syncOrderSuccess$.subscribe((result) => emits.push(result));
      actions$.next(OrdersActions.syncOrderSuccess({ order: mockOrder }));

      expect(emits[0]).toEqual(OrdersActions.saveOrder());
    });
  });

  describe('deleteOrder$', () => {
    it('should return an action when delete order got success', () => {
      const orderService = TestBed.inject(OrderService);
      const response = {
        status: 204,
        statusText: 'No Content',
        ok: true,
        type: HttpEventType.Response
      } as HttpResponse<Object>;

      spyOn(orderService, 'deleteOrder').withArgs('1').and.returnValue(of(response));
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.deleteOrder$.subscribe((result) => emits.push(result));

      actions$.next(
        OrdersActions.deleteOrder({
          id: '1',
        })
      );

      expect(emits[0]).toEqual(OrdersActions.deleteOrderSuccess({ id: '1' }));
    });

    it('should return an action when delete order got failed', () => {
      const orderService = TestBed.inject(OrderService);
      const response = {
        status: 401,
        statusText: 'Unauthorized',
        ok: false,
        type: HttpEventType.Response
      } as HttpResponse<Object>;

      spyOn(orderService, 'deleteOrder').withArgs('1').and.returnValue(of(response));
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.deleteOrder$.subscribe((result) => emits.push(result));

      actions$.next(
        OrdersActions.deleteOrder({
          id: '1',
        })
      );

      expect(emits[0]).toEqual(OrdersActions.deleteOrderFailure());
    });

    it('should return an action when delete order throws error', () => {
      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'deleteOrder').withArgs('1').and.returnValue(throwError('error'));
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.deleteOrder$.subscribe((result) => emits.push(result));

      actions$.next(
        OrdersActions.deleteOrder({
          id: '1',
        })
      );

      expect(emits[0]).toEqual(OrdersActions.deleteOrderFailure());
    });
  });

  describe('deleteOrderLine$', () => {
    it('should return an action when delete order line got success', () => {
      const orderService = TestBed.inject(OrderService);
      const response = {
        status: 204,
        statusText: 'No Content',
        ok: true,
        type: HttpEventType.Response
      };

      orderService.deleteOrderLine = jasmine.createSpy('deleteOrderLine').and.returnValue(of(response));

      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.deleteOrderLine$.subscribe((result) => emits.push(result));

      actions$.next(
        OrdersActions.deleteOrderLine({
          orderLineId: '1',
        })
      );

      expect(orderService.deleteOrderLine).toHaveBeenCalledTimes(1);
      expect(emits[0]).toEqual(OrdersActions.deleteOrderLineSuccess({ orderLineId: '1' }));
    });

    it('should return an action when delete order line got failed', () => {
      const orderService = TestBed.inject(OrderService);
      const response = {
        status: 401,
        statusText: 'Unauthorized',
        ok: false,
        type: HttpEventType.Response,
        body: 'error'
      };

      orderService.deleteOrderLine = jasmine.createSpy('deleteOrderLine').and.returnValue(of(response));

      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.deleteOrderLine$.subscribe((result) => emits.push(result));

      actions$.next(
        OrdersActions.deleteOrderLine({
          orderLineId: '1',
        })
      );

      expect(orderService.deleteOrderLine).toHaveBeenCalledTimes(1);
      expect(emits[0]).toEqual(OrdersActions.deleteOrderLineFailure({errorMessage: "error" }));
    });

    it('should return an action when delete order line throws error', () => {
      const orderService = TestBed.inject(OrderService);
      const errorMessage = 'Your customerId was not found';

      orderService.deleteOrderLine = jasmine.createSpy('deleteOrderLine').and.returnValue(throwError(errorMessage));

      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.deleteOrderLine$.subscribe((result) => emits.push(result));

      actions$.next(
        OrdersActions.deleteOrderLine({
          orderLineId: '1',
        })
      );

      expect(orderService.deleteOrderLine).toHaveBeenCalledTimes(1);
      expect(emits[0]).toEqual(OrdersActions.deleteOrderLineFailure({ errorMessage: errorMessage }));
    });
  });

  describe('updateOrder$', () => {
    it('should return an action when save order succeeds', () => {
      const order = {
        id: '1',
      } as OrderResponse;

      const orderLines = {
        items: [
          {
            id: '1',
          },
          {
            id: '2',
            isDeleted: true,
          },
        ],
        itemCount: 2,
        totalItems: 2,
        totalPages: 1,
        pageNumber: 1
      } as Paginated<OrderLineResponse>;

      const response = {
        status: 204,
        statusText: 'No Content',
        ok: true,
        type: HttpEventType.Response
      } as HttpResponse<Object>;

      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'updateOrder').withArgs(order).and.returnValue(of(response));
      spyOn(orderService, 'updateOrderLine').withArgs(order.id, orderLines).and.returnValue(of(batchResponseMock));

      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = new BehaviorSubject(order).asObservable();
      ordersFacade.orderLines$ = new BehaviorSubject(orderLines).asObservable();

      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.updateOrder$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.saveOrder());

      expect(emits[0]).toEqual(OrdersActions.saveOrderSuccess());
    });

    it('should return an action when save order fails', () => {
      const order = {
        id: '1',
      } as OrderResponse;

      const orderLines = {
        items: [
          {
            id: '1',
          }
        ],
        itemCount: 1,
        totalItems: 1,
        totalPages: 1,
        pageNumber: 1
      } as Paginated<OrderLineResponse>;

      const response = {
        status: 400,
        statusText: 'Bad Request',
        ok: false,
        type: HttpEventType.Response
      } as HttpResponse<Object>;

      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'updateOrder').withArgs(order).and.returnValue(of(response));
      spyOn(orderService, 'updateOrderLine').withArgs(order.id, orderLines).and.returnValue(of(batchResponseMock));

      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = new BehaviorSubject(order).asObservable();
      ordersFacade.orderLines$ = new BehaviorSubject(orderLines).asObservable();

      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.updateOrder$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.saveOrder());

      expect(emits[0]).toEqual(OrdersActions.saveOrderFailure());
    });

    it('should return an action when save order throws an error', () => {
      const order = {
        id: '1',
      } as OrderResponse;

      const orderLines = {
        items: [
          {
            id: '1',
          }
        ],
        itemCount: 1,
        totalItems: 1,
        totalPages: 1,
        pageNumber: 1
      } as Paginated<OrderLineResponse>;

      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'updateOrder').withArgs(order).and.returnValue(throwError('error'));
      spyOn(orderService, 'updateOrderLine').withArgs(order.id, orderLines).and.returnValue(of(batchResponseMock));

      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = new BehaviorSubject(order).asObservable();
      ordersFacade.orderLines$ = new BehaviorSubject(orderLines).asObservable();

      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.updateOrder$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.saveOrder());

      expect(emits[0]).toEqual(OrdersActions.saveOrderFailure());
    });
  });

  describe('sendOrder$', () => {
    it('should return a succeeded action when send order succeeds', () => {
      const order = { id: '1' } as OrderResponse;
      const emailRequest =  { subject: 'testSubject' } as OrderEmailRequestModel;

      const orderLines = {
        items: [
          {
            id: '1',
          },
          {
            id: '2',
            isDeleted: true,
          },
        ],
        itemCount: 2,
        totalItems: 2,
        totalPages: 1,
        pageNumber: 1
      } as Paginated<OrderLineResponse>;

      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'sendOrder').withArgs(order, orderLines.items, emailRequest).and.returnValue(of(true));
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = new BehaviorSubject(order).asObservable();
      ordersFacade.orderLines$ = new BehaviorSubject(orderLines).asObservable();
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.sendOrder$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.sendOrder({ emailRequest }));

      expect(emits[0]).toEqual(OrdersActions.sendOrderSuccess());
    });

    it('should trigger the save order service call when the order is not digital', () => {
      const order = { id: '1' } as OrderResponse;
      const emailRequest =  { subject: 'testSubject' } as OrderEmailRequestModel;

      const orderLines = {
        items: [
          {
            id: '1',
          },
          {
            id: '2',
            isDeleted: true,
          },
        ],
        itemCount: 2,
        totalItems: 2,
        totalPages: 1,
        pageNumber: 1
      } as Paginated<OrderLineResponse>;

      const orderService = TestBed.inject(OrderService);
      const sendOrderSpy = spyOn(orderService, 'sendOrder').and.returnValue(of(true));
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = new BehaviorSubject(order).asObservable();
      ordersFacade.orderLines$ = new BehaviorSubject(orderLines).asObservable();
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.sendOrder$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.sendOrder({ emailRequest }));

      expect(sendOrderSpy.calls.all()[0].args).toEqual([order, orderLines.items, emailRequest]);
    });

    it('should trigger the save digital order service call when the order is digital', () => {
      const order = { id: '1', isDigital: true } as OrderResponse;
      const emailRequest =  { subject: 'testSubject' } as OrderEmailRequestModel;
      const orderLines = {
        items: [
          {
            id: '1',
          },
          {
            id: '2',
            isDeleted: true,
          },
        ],
        itemCount: 2,
        totalItems: 2,
        totalPages: 1,
        pageNumber: 1
      } as Paginated<OrderLineResponse>;

      const orderService = TestBed.inject(OrderService);
      const sendDigitalOrderSpy = spyOn(orderService, 'sendOrder').and.returnValue(of(true));
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = new BehaviorSubject(order).asObservable();
      ordersFacade.orderLines$ = new BehaviorSubject(orderLines).asObservable();
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.sendOrder$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.sendOrder({ emailRequest }));

      expect(sendDigitalOrderSpy.calls.all()[0].args).toEqual([order, orderLines.items, emailRequest]);
    });

    it('should return an action when send order fails', () => {
      const order = { id: '1' } as OrderResponse;
      const emailRequest = { subject: 'testSubject' } as OrderEmailRequestModel;
      const orderLines = {
        items: [
          {
            id: '1',
          },
          {
            id: '2',
            isDeleted: true,
          },
        ],
        itemCount: 2,
        totalItems: 2,
        totalPages: 1,
        pageNumber: 1
      } as Paginated<OrderLineResponse>;

      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'sendOrder').withArgs(order, orderLines.items, emailRequest).and.returnValue(of(false));
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = new BehaviorSubject(order).asObservable();
      ordersFacade.orderLines$ = new BehaviorSubject(orderLines).asObservable();
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.sendOrder$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.sendOrder({ emailRequest }));

      expect(emits[0]).toEqual(OrdersActions.sendOrderFailure());
    });

    it('should return an action when send order throws an error', () => {
      const order = { id: '1' } as OrderResponse;
      const emailRequest = { subject: 'testSubject' } as OrderEmailRequestModel;
      const orderLines = {
        items: [
          {
            id: '1',
          },
          {
            id: '2',
            isDeleted: true,
          },
        ],
        itemCount: 2,
        totalItems: 2,
        totalPages: 1,
        pageNumber: 1
      } as Paginated<OrderLineResponse>;

      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'sendOrder').withArgs(order, orderLines.items, emailRequest).and.returnValue(throwError('error'));
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = new BehaviorSubject(order).asObservable();
      ordersFacade.orderLines$ = new BehaviorSubject(orderLines).asObservable();
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.sendOrder$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.sendOrder({ emailRequest }));

      expect(emits[0]).toEqual(OrdersActions.sendOrderFailure());
    });
  });

  describe('loadOrder$', () => {
    it('should return an action when load order got success', () => {
      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'getOrderById').withArgs('1').and.returnValue(of(mockOrder));
      spyOn(orderService, 'getOrderLinesByOrderId').withArgs('1', 1, 100).and.returnValue(of(mockOrderLineResponse));
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.loadOrder$.subscribe((result) => emits.push(result));

      actions$.next(
        OrdersActions.loadOrder({
          orderId: '1',
          pageNumber: 1,
          pageSize: 100
        })
      );

      expect(emits[0]).toEqual(
        OrdersActions.loadOrderSuccess({
          orderResponse: mockOrder,
          orderLineResponse: mockOrderLineResponse,
        })
      );
    });

    it('should return failure action when get order by id got failure', () => {
      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'getOrderById').withArgs('1').and.returnValue(throwError('error'));
      spyOn(orderService, 'getOrderLinesByOrderId').withArgs('1', 1, 100).and.returnValue(of(mockOrderLineResponse));
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.loadOrder$.subscribe((result) => emits.push(result));

      actions$.next(
        OrdersActions.loadOrder({
          orderId: '1',
          pageNumber: 1,
          pageSize: 100
        })
      );

      expect(emits[0]).toEqual(OrdersActions.loadOrderFailure());
    });

    it('should return failure action when get order line by headerid got failure', () => {
      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'getOrderById').withArgs('1').and.returnValue(of(mockOrder));
      spyOn(orderService, 'getOrderLinesByOrderId').withArgs('1', 1, 100).and.returnValue(throwError('error'));
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.loadOrder$.subscribe((result) => emits.push(result));

      actions$.next(
        OrdersActions.loadOrder({
          orderId: '1',
          pageNumber: 1,
          pageSize: 100
        })
      );

      expect(emits[0]).toEqual(OrdersActions.loadOrderFailure());
    });
  });

  describe('loadOrderSummaries$', () => {
    it('should return an action when load order summaries got success', () => {
      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'getOrderSummaries').and.returnValues(of(mockOrderSummaries));

      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.loadOrderSummaries$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.loadOrderSummaries({ pageNumber:1, pageSize:1 }));

      expect(emits[0]).toEqual(OrdersActions.loadOrderSummariesSuccess({ orderSummaries: mockOrderSummaries }));
    });

    it('should return failure action when get order summaries got failure', () => {
      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'getOrderSummaries').and.returnValue(throwError('error'));

      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.loadOrderSummaries$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.loadOrderSummaries({ pageNumber:1, pageSize:1 }));

      expect(emits[0]).toEqual(OrdersActions.loadOrderSummariesFailure());
    });
  });

  describe('loadOrderSummariesByProjectId$', () => {
    it('should return an action when load order summaries by projectId got success', () => {
      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'getOrderSummaries').withArgs(1, 1, '1').and.returnValue(of(mockOrderSummaries));

      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.loadOrderSummariesByProjectId$.subscribe((result) => emits.push(result));

      actions$.next(
        OrdersActions.loadOrderSummariesByProjectId({
          projectId: '1',
          pageNumber: 1,
          pageSize: 1
        })
      );

      expect(emits[0]).toEqual(
        OrdersActions.loadOrderSummariesByProjectIdSuccess({
          orderSummaries: mockOrderSummaries
        })
      );
    });

    it('should return failure action when get order summaries by projectId got failure', () => {
      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'getOrderSummaries').withArgs(1, 1, '1').and.returnValue(throwError('error'));

      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.loadOrderSummariesByProjectId$.subscribe((result) => emits.push(result));

      actions$.next(
        OrdersActions.loadOrderSummariesByProjectId({
          projectId: '1',
           pageNumber: 1,
           pageSize: 1
        })
      );

      expect(emits[0]).toEqual(OrdersActions.loadOrderSummariesByProjectIdFailure());
    });
  });

  describe('orderSelected$', () => {
    it('should load order when order has been selected', () => {
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.orderSelected$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.orderSelected({ id: '1' }));

      expect(emits[0]).toEqual(OrdersActions.loadOrder({ orderId: '1' }));
    });
  });

  describe('orderLineRecalculated$', () => {
    it('should return an action when order line quantity update was successful', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      const orderLines = [
        {
          bomLineId: 'bom-line-id-1',
          catalogNumber: 'catalog-number-1',
          componentId: 'component-id-1',
          componentName: 'componentName-1',
          catalog: "catalog-1",
          id: 'item-id-1',
          manufacturerName: 'manufacturer-1',
          orderId: 'order-id-1',
          size: 'size-1',
          requestPricing: {
            currency: 'USD',
            unitPrice: 10,
            uomQuantity: 1,
            quantity: 10,
            totalPrice: 100
          }
        },
        {
          bomLineId: 'bom-line-id-2',
          catalogNumber: 'catalog-number-2',
          componentId: 'component-id-1',
          componentName: 'componentName-2',
          catalog: "catalog-2",
          id: 'item-id-2',
          manufacturerName: 'manufacturer-2',
          orderId: 'order-id-1',
          size: 'size-1',
          requestPricing: {
            currency: 'USD',
            unitPrice: 10,
            uomQuantity: 1,
            quantity: 10,
            totalPrice: 100
          }
        },
      ] as OrderLineResponse[];
      ordersFacade.orderLines$ = of({ items: orderLines } as Paginated<OrderLineResponse>);

      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'calculateOrderLineTotalPrice').and.returnValue(of(20));
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.orderLineRecalculated$.subscribe((result) => emits.push(result));

      const orderLineQtyUpdatedParams = {
        lineId: 'item-id-1',
        newQuantity: 2,
      };
      actions$.next(OrdersActions.orderLineQuantityUpdated(orderLineQtyUpdatedParams));

      expect(emits[0]).toEqual(
        OrdersActions.orderLineRecalculateSuccess({ lineId: 'item-id-1', newQuantity: 2, newTotalCost: 20 })
      );
      expect(orderService.calculateOrderLineTotalPrice).toHaveBeenCalledWith(10, 1, 2);
    });

    it('should return an action when order line quantity update failed', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      const orderLines = [
        {
          bomLineId: 'bom-line-id-1',
          catalogNumber: 'catalog-number-1',
          componentId: 'component-id-1',
          componentName: 'componentName-1',
          catalog: "catalog-1",
          id: 'item-id-1',
          manufacturerName: 'manufacturerName-1',
          orderId: 'order-id-1',
          size: 'size-1',
          totalCost: 100,
          requestPricing: {
            currency: 'USD',
            unitPrice: 10,
            uomQuantity: 1,
            quantity: 10
          }
        },
        {
          bomLineId: 'bom-line-id-2',
          catalogNumber: 'catalog-number-1',
          componentId: 'component-id-1',
          componentName: 'componentName-1',
          catalog: "catalog-1",
          id: 'item-id-2',
          manufacturerName: 'manufacturerName-1',
          orderId: 'order-id-1',
          size: 'size-1',
          requestPricing: {
            currency: 'USD',
            unitPrice: 10,
            uomQuantity: 1,
            quantity: 10,
            totalPrice: 100
          }
        },
      ] as OrderLineResponse[];
      ordersFacade.orderLines$ = of({ items: orderLines } as Paginated<OrderLineResponse>);

      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'calculateOrderLineTotalPrice').and.returnValue(throwError('error'));
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.orderLineRecalculated$.subscribe((result) => emits.push(result));

      const orderLineQtyUpdatedParams = {
        lineId: 'item-id-2',
        newQuantity: 2,
      };
      actions$.next(OrdersActions.orderLineQuantityUpdated(orderLineQtyUpdatedParams));

      expect(emits[0]).toEqual(OrdersActions.orderLineRecalculateFailure({ lineId: 'item-id-2', oldQuantity: 10 }));
    });
  });

  describe('setResolutionSuccess$', () => {
    it('should update the order line when the setOrderLinesResolution action was called', () => {
      const orderLineIds =  mockOrderLineResponse.items.map(x => x.id);
      const effects = TestBed.inject(OrdersEffects);

      const emits = [];

      effects.setResolutionSuccess$.subscribe((result) => emits.push(result));
      actions$.next(OrdersActions.setOrderLinesResolution({ linesIds: orderLineIds, resolution: ResolutionEnum.Accepted }));

      expect(emits[0]).toEqual(OrdersActions.saveOrderLines({ orderLineIds: orderLineIds }));
    });

    it('should update the order line when the setOrderLineResolution action was called', () => {
      const orderLineIds =  mockOrderLineResponse.items.map(x => x.id);
      const effects = TestBed.inject(OrdersEffects);

      const emits = [];

      effects.setResolutionSuccess$.subscribe((result) => emits.push(result));
      actions$.next(OrdersActions.setOrderLineResolution({ lineId: orderLineIds[0], resolution: ResolutionEnum.Declined }));

      expect(emits[0]).toEqual(OrdersActions.saveOrderLines({ orderLineIds: orderLineIds }));
    });
  });

  describe('updateOrderLines$', () => {
    it('should return an action when save order lines succeeds', () => {
      const orderService = TestBed.inject(OrderService);
      orderService.updateOrderLine = jasmine.createSpy('updateOrderLine').and.returnValue(of(batchResponseMock));

      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = new BehaviorSubject(mockOrder).asObservable();
      ordersFacade.orderLines$ = new BehaviorSubject(mockOrderLineResponse).asObservable();

      const orderLineIds =  mockOrderLineResponse.items.map(x => x.id);

      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.updateOrderLines$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.saveOrderLines({ orderLineIds: orderLineIds }));

      expect(emits[0]).toEqual(OrdersActions.saveOrderLinesSuccess());
    });

    it('should return an action when save order lines fails', () => {
      const orderService = TestBed.inject(OrderService);
      batchResponseMock.missingCount = 1;

      orderService.updateOrderLine = jasmine.createSpy('updateOrderLine').and.returnValue(of(batchResponseMock));

      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = new BehaviorSubject(mockOrder).asObservable();
      ordersFacade.orderLines$ = new BehaviorSubject(mockOrderLineResponse).asObservable();

      const orderLineIds = mockOrderLineResponse.items.map(x => x.id);

      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.updateOrderLines$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.saveOrderLines({ orderLineIds: orderLineIds }));

      expect(emits[0]).toEqual(OrdersActions.saveOrderLinesFailure());
    });

    it('should return an action when save order lines throws an error', () => {
      const orderService = TestBed.inject(OrderService);
      orderService.updateOrderLine = jasmine.createSpy('updateOrderLine').and.returnValue(throwError('error'));

      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = new BehaviorSubject(mockOrder).asObservable();
      ordersFacade.orderLines$ = new BehaviorSubject(mockOrderLineResponse).asObservable();

      const orderLineIds = mockOrderLineResponse.items.map(x => x.id);

      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.updateOrderLines$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.saveOrderLines({ orderLineIds: orderLineIds }));

      expect(emits[0]).toEqual(OrdersActions.saveOrderLinesFailure());
    });
  });
});
