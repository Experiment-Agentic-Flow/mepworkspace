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
  OrderLineViewModel,
  OrderStatusEnum,
  OrderViewModel,
} from '@hcworkspace/sxui/orders/model';
import { TranslocoService } from '@ngneat/transloco';
import { OrdersFacade } from './orders.facade';
import { OrderService } from '../services/order.service';
import { StateService } from '../application-services/state.service';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

describe('OrdersEffects', () => {
  let actions$: ReplaySubject<any>;

  const mockOrder1 = {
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
  } as OrderViewModel;

  const mockOrder2 = {
    accountNo: 'account-no-2',
    billingAddress: 'billing-address-2',
    bomName: 'bom-name-2',
    contactEmails: ['contact-email-2'],
    id: 'id-2',
    internalNotes: 'internal-notes-2',
    isDigital: false,
    isEmailToSupplier: false,
    projectName: 'project-name-2',
    purchaseOrderNo: 'purchase-order-no-2',
    requiredByDate: new Date(),
    shippingAddress: 'shipping-address-2',
    status: OrderStatusEnum.Draft,
    supplierName: 'supplier-name-2',
    totalOrderCost: 1000,
    totalOrderQuantity: 10,
  } as OrderViewModel;

  const mockOrderViews = [mockOrder1, mockOrder2] as OrderViewModel[];

  const mockOrderLineViews = [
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
  ] as OrderLineViewModel[];

  const mocksSessionToken = {
    uuid: 'uuid-test',
    name: 'name-test',
    email: 'email-test'
  } as SessionToken

  beforeEach(() => {
    const orderServiceStub = MockService(OrderService, {
      createOrders: () => EMPTY,
      getOrderById: () => EMPTY,
      getOrders: () => EMPTY,
      getOrderLinesByOrderId: () => EMPTY,
      calculateOrderLineTotalPrice: () => EMPTY,
      deleteOrder: () => EMPTY,
      saveOrder: () => EMPTY,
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
            currency: 'USD',
            description: 'description-1',
            manufacturer: 'manufacturer-1',
            quantity: 10,
            size: 'size-1',
            supplierId: 'supplier-id-1',
            supplierName: 'supplier-name-1',
            totalPrice: 100,
            unitPrice: 10,
            uom: 1,
          },
        ],
      };
      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'createOrders').and.returnValue(of(['1']));
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.createOrders$.subscribe((result) => emits.push(result));

      actions$.next(
        OrdersActions.createOrders({
          createOrdersRequest,
        })
      );

      expect(emits[0]).toEqual(OrdersActions.createOrdersSuccess({ orderIds: ['1'] }));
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
            currency: 'USD',
            description: 'description-1',
            manufacturer: 'manufacturer-1',
            quantity: 10,
            size: 'size-1',
            supplierId: 'supplier-id-1',
            supplierName: 'supplier-name-1',
            totalPrice: 100,
            unitPrice: 10,
            uom: 1,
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

      expect(emits[0]).toEqual(OrdersActions.loadOrder({ id: '1' }));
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
          order: mockOrder1,
          orderLines: mockOrderLineViews
        })
      );

      expect(emits[0]).toEqual(OrdersActions.syncOrderSuccess({ order: mockOrder1 }));
    });

    it('should return an action when sync order got failure', () => {
      const syncOrderService = TestBed.inject(SyncOrderService);
      spyOn(syncOrderService, 'syncOrder').and.returnValue(throwError('error'));
      const stateService = TestBed.inject(StateService);
      stateService.sessionToken$ = new BehaviorSubject(mocksSessionToken).asObservable();
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.syncOrder$.subscribe((result) => emits.push(result));

      actions$.next(
        OrdersActions.syncOrder({
          order: mockOrder1,
          orderLines: mockOrderLineViews
        })
      );

      expect(emits[0]).toEqual(OrdersActions.syncOrderFailure());
    });
  });

  describe('syncOrderSuccess$', () => {
    it('should save and load order when sync order got success', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = new BehaviorSubject(mockOrder1).asObservable();
      const effects = TestBed.inject(OrdersEffects);

      const emits = [];

      effects.syncOrderSuccess$.subscribe((result) => emits.push(result));
      actions$.next(OrdersActions.syncOrderSuccess({ order: mockOrder1 }));

      expect(emits[0]).toEqual(OrdersActions.saveOrder({ order: mockOrder1 }));
      expect(emits[1]).toEqual(OrdersActions.loadOrder({ id: mockOrder1.id }));
    });
  });

  describe('deleteOrder$', () => {
    it('should return an action when delete order got success', () => {
      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'deleteOrder').withArgs('1').and.returnValue(of(true));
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
      spyOn(orderService, 'deleteOrder').withArgs('1').and.returnValue(of(false));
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

  describe('saveOrder$', () => {
    it('should return an action when save order succeeds', () => {
      const order = {
        id: '1',
      } as OrderViewModel;
      const orderLines = [
        {
          id: '1',
        },
        {
          id: '2',
          isDeleted: true,
        },
      ] as OrderLineViewModel[];
      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'saveOrder').withArgs(order, orderLines).and.returnValue(of(true));
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.orderLines$ = new BehaviorSubject(orderLines).asObservable();
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.saveOrder$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.saveOrder({ order }));

      expect(emits[0]).toEqual(OrdersActions.saveOrderSuccess());
    });

    it('should return an action when save order fails', () => {
      const order = {
        id: '1',
      } as OrderViewModel;
      const orderLines = [
        {
          id: '1',
        },
      ] as OrderLineViewModel[];
      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'saveOrder').withArgs(order, orderLines).and.returnValue(of(false));
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.orderLines$ = new BehaviorSubject(orderLines).asObservable();
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.saveOrder$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.saveOrder({ order }));

      expect(emits[0]).toEqual(OrdersActions.saveOrderFailure());
    });

    it('should return an action when save order throws an error', () => {
      const order = {
        id: '1',
      } as OrderViewModel;
      const orderLines = [
        {
          id: '1',
        },
      ] as OrderLineViewModel[];
      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'saveOrder').withArgs(order, orderLines).and.returnValue(throwError('error'));
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.orderLines$ = new BehaviorSubject(orderLines).asObservable();
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.saveOrder$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.saveOrder({ order }));

      expect(emits[0]).toEqual(OrdersActions.saveOrderFailure());
    });
  });

  xdescribe('sendOrder$', () => {
    it('should return a succeeded action when send order succeeds', () => {
      const order = { id: '1' } as OrderViewModel;
      const emailRequest =  { subject: 'testSubject' } as OrderEmailRequestModel;
      const orderLines = [
        {
          id: '1',
        },
        {
          id: '2',
          isDeleted: true,
        },
      ] as OrderLineViewModel[];

      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'sendOrder').withArgs(order, orderLines, emailRequest).and.returnValue(of(true));
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.orderLines$ = new BehaviorSubject(orderLines).asObservable();
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.sendOrder$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.sendOrder({ order, emailRequest }));

      expect(emits[0]).toEqual(OrdersActions.sendOrderSuccess());
    });

    it('should trigger the save order service call when the order is not digital', () => {
      const order = { id: '1' } as OrderViewModel;
      const emailRequest =  { subject: 'testSubject' } as OrderEmailRequestModel;
      const orderLines = [
        {
          id: '1',
        },
        {
          id: '2',
          isDeleted: true,
        },
      ] as OrderLineViewModel[];

      const orderService = TestBed.inject(OrderService);
      const sendOrderSpy = spyOn(orderService, 'sendOrder').and.returnValue(of(true));
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.orderLines$ = new BehaviorSubject(orderLines).asObservable();
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.sendOrder$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.sendOrder({ order, emailRequest }));

      expect(sendOrderSpy).toHaveBeenCalledWith(order, orderLines, emailRequest);
    });

    it('should trigger the save digital order service call when the order is digital', () => {
      const order = { id: '1', isDigital: true } as OrderViewModel;
      const emailRequest =  { subject: 'testSubject' } as OrderEmailRequestModel;
      const orderLines = [
        {
          id: '1',
        },
        {
          id: '2',
          isDeleted: true,
        },
      ] as OrderLineViewModel[];

      const orderService = TestBed.inject(OrderService);
      const sendDigitalOrderSpy = spyOn(orderService, 'sendDigitalOrder').and.returnValue(of(true));
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.orderLines$ = new BehaviorSubject(orderLines).asObservable();
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.sendOrder$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.sendOrder({ order, emailRequest }));

      //TODO: expect(sendDigitalOrderSpy).toHaveBeenCalledWith(order, orderLines, emailRequest);
    });

    it('should return an action when send order fails', () => {
      const order = { id: '1' } as OrderViewModel;
      const emailRequest = { subject: 'testSubject' } as OrderEmailRequestModel;
      const orderLines = [
        {
          id: '1',
        },
        {
          id: '2',
          isDeleted: true,
        },
      ] as OrderLineViewModel[];

      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'sendOrder').withArgs(order, orderLines, emailRequest).and.returnValue(of(false));
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.orderLines$ = new BehaviorSubject(orderLines).asObservable();
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.sendOrder$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.sendOrder({ order, emailRequest }));

      expect(emits[0]).toEqual(OrdersActions.sendOrderFailure());
    });

    it('should return an action when send order throws an error', () => {
      const order = { id: '1' } as OrderViewModel;
      const emailRequest = { subject: 'testSubject' } as OrderEmailRequestModel;
      const orderLines = [
        {
          id: '1',
        },
        {
          id: '2',
          isDeleted: true,
        },
      ] as OrderLineViewModel[];

      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'sendOrder').withArgs(order, orderLines, emailRequest).and.returnValue(throwError('error'));
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.orderLines$ = new BehaviorSubject(orderLines).asObservable();
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.sendOrder$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.sendOrder({ order, emailRequest }));

      expect(emits[0]).toEqual(OrdersActions.sendOrderFailure());
    });
  });

  describe('loadOrder$', () => {
    it('should return an action when load order got success', () => {
      const orderView = {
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
      } as OrderViewModel;
      const orderLineViews = [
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
      ] as OrderLineViewModel[];
      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'getOrderById').withArgs('1').and.returnValue(of(mockOrder1));
      spyOn(orderService, 'getOrderLinesByOrderId').withArgs('1').and.returnValue(of(mockOrderLineViews));
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.loadOrder$.subscribe((result) => emits.push(result));

      actions$.next(
        OrdersActions.loadOrder({
          id: '1',
        })
      );

      expect(emits[0]).toEqual(
        OrdersActions.loadOrderSuccess({
          orderView: mockOrder1,
          orderLineViews: mockOrderLineViews,
        })
      );
    });

    it('should return failure action when get order by id got failure', () => {
      const orderLineViews = [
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
      ] as OrderLineViewModel[];
      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'getOrderById').withArgs('1').and.returnValue(throwError('error'));
      spyOn(orderService, 'getOrderLinesByOrderId').withArgs('1').and.returnValue(of(mockOrderLineViews));
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.loadOrder$.subscribe((result) => emits.push(result));

      actions$.next(
        OrdersActions.loadOrder({
          id: '1',
        })
      );

      expect(emits[0]).toEqual(OrdersActions.loadOrderFailure());
    });

    it('should return failure action when get order line by headerid got failure', () => {
      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'getOrderById').withArgs('1').and.returnValue(of(mockOrder1));
      spyOn(orderService, 'getOrderLinesByOrderId').withArgs('1').and.returnValue(throwError('error'));
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.loadOrder$.subscribe((result) => emits.push(result));

      actions$.next(
        OrdersActions.loadOrder({
          id: '1',
        })
      );

      expect(emits[0]).toEqual(OrdersActions.loadOrderFailure());
    });
  });

  describe('loadOrders$', () => {
    it('should return an action when load orders got success', () => {
      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'getOrders').and.returnValues(of(mockOrderViews));

      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.loadOrders$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.loadOrders());

      expect(emits[0]).toEqual(OrdersActions.loadOrdersSuccess({ orderViews: mockOrderViews }));
    });

    it('should return failure action when get orders got failure', () => {
      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'getOrders').and.returnValue(throwError('error'));

      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.loadOrders$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.loadOrders());

      expect(emits[0]).toEqual(OrdersActions.loadOrdersFailure());
    });
  });

  describe('loadOrdersByProjectId$', () => {
    it('should return an action when load orders by projectId got success', () => {
      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'getOrders').withArgs('1').and.returnValue(of(mockOrderViews));

      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.loadOrdersByProjectId$.subscribe((result) => emits.push(result));

      actions$.next(
        OrdersActions.loadOrdersByProjectId({
          projectId:'1'
        })
      );

      expect(emits[0]).toEqual(
        OrdersActions.loadOrdersByProjectIdSuccess({
          orderViews: mockOrderViews
        })
      );
    });

    it('should return failure action when get orders by projectId got failure', () => {
      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'getOrders').withArgs('1').and.returnValue(throwError('error'));

      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.loadOrdersByProjectId$.subscribe((result) => emits.push(result));

      actions$.next(
        OrdersActions.loadOrdersByProjectId({
          projectId:'1'
        })
      );

      expect(emits[0]).toEqual(OrdersActions.loadOrdersByProjectIdFailure());
    });
  });

  describe('orderSelected$', () => {
    it('should load order when order has been selected', () => {
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.orderSelected$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.orderSelected({ id: '1' }));

      expect(emits[0]).toEqual(OrdersActions.loadOrder({ id: '1' }));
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
          currency: 'USD',
          description: 'description-1',
          id: 'item-id-1',
          manufacturer: 'manufacturer-1',
          orderId: 'order-id-1',
          quantity: 10,
          size: 'size-1',
          totalPrice: 100,
          unitPrice: 10,
          uom: 1,
        },
        {
          bomLineId: 'bom-line-id-2',
          catalogNumber: 'catalog-number-1',
          componentId: 'component-id-1',
          currency: 'USD',
          description: 'description-1',
          id: 'item-id-2',
          manufacturer: 'manufacturer-1',
          orderId: 'order-id-1',
          quantity: 10,
          size: 'size-1',
          totalPrice: 100,
          unitPrice: 10,
          uom: 1,
        },
      ] as OrderLineViewModel[];
      ordersFacade.orderLines$ = of(<any>orderLines);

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
        OrdersActions.orderLineRecalculateSuccess({ lineId: 'item-id-1', newQuantity: 2, newTotalPrice: 20 })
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
          currency: 'USD',
          description: 'description-1',
          id: 'item-id-1',
          manufacturer: 'manufacturer-1',
          orderId: 'order-id-1',
          quantity: 10,
          size: 'size-1',
          totalPrice: 100,
          unitPrice: 10,
          uom: 1,
        },
        {
          bomLineId: 'bom-line-id-2',
          catalogNumber: 'catalog-number-1',
          componentId: 'component-id-1',
          currency: 'USD',
          description: 'description-1',
          id: 'item-id-2',
          manufacturer: 'manufacturer-1',
          orderId: 'order-id-1',
          quantity: 10,
          size: 'size-1',
          totalPrice: 100,
          unitPrice: 10,
          uom: 1,
        },
      ] as OrderLineViewModel[];
      ordersFacade.orderLines$ = of(<any>orderLines);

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
});
