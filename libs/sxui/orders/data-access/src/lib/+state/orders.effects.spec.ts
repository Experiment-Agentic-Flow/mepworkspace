import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { MockService } from 'ng-mocks';
import { OrderService } from '../services/order.service';
import { OrdersEffects } from './orders.effects';
import * as OrdersActions from './orders.actions';
import {
  CreateOrdersRequest,
  OrderLineViewModel,
  OrderStatusEnum,
  OrderViewModel,
  SaveOrderRequest,
} from '@hcworkspace/sxui/orders/model';
import { TranslocoService } from '@ngneat/transloco';
import { OrdersFacade } from './orders.facade';

describe('OrdersEffects', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    const orderServiceStub = MockService(OrderService, {
      createOrders: () => EMPTY,
      getOrderById: () => EMPTY,
      getOrderLinesByOrderId: () => EMPTY,
      calculateOrderLineTotalPrice: () => EMPTY,
      deleteOrder: () => EMPTY,
      saveOrder: () => EMPTY,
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
      orderLines$: EMPTY,
    };

    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [
        OrdersEffects,
        { provide: OrderService, useFactory: () => orderServiceStub },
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
    it('should load first order when create order got success', () => {
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.createOrdersSuccess$.subscribe((result) => emits.push(result));

      actions$.next(OrdersActions.createOrdersSuccess({ orderIds: ['1', '2'] }));

      expect(emits[0]).toEqual(OrdersActions.loadOrder({ id: '1' }));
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
      const orderService = TestBed.inject(OrderService);
      const orderToSave: SaveOrderRequest = {
        id: '1',
        isEmailToSupplier: false,
        requiredByDate: undefined,
        shippingAddress: 'test',
        status: OrderStatusEnum.Draft,
        contactEmails: [],
        internalNotes: 'test',
        bomOrderLines: [],
      };
      spyOn(orderService, 'saveOrder').withArgs(orderToSave).and.returnValue(of(true));
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.saveOrder$.subscribe((result) => emits.push(result));

      const order: OrderViewModel = {
        id: '1',
        accountNo: 'test',
        billingAddress: 'test',
        bomName: 'test',
        contactEmails: [],
        internalNotes: 'test',
        isEmailToSupplier: false,
        projectName: 'test',
        purchaseOrderNo: 'test',
        requiredByDate: undefined,
        shippingAddress: 'test',
        status: OrderStatusEnum.Draft,
        supplierName: 'test',
        totalOrderCost: 0,
        totalOrderQuantity: 0,
      };
      actions$.next(OrdersActions.saveOrder({ order: order, bomOrderLines: [] }));

      expect(emits[0]).toEqual(OrdersActions.saveOrderSuccess({ id: '1' }));
    });

    it('should return an action when save order fails', () => {
      const orderService = TestBed.inject(OrderService);
      const orderToSave: SaveOrderRequest = {
        id: '1',
        isEmailToSupplier: false,
        requiredByDate: undefined,
        shippingAddress: 'test',
        status: OrderStatusEnum.Draft,
        contactEmails: [],
        internalNotes: 'test',
        bomOrderLines: [],
      };
      spyOn(orderService, 'saveOrder').withArgs(orderToSave).and.returnValue(of(false));
      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.saveOrder$.subscribe((result) => emits.push(result));

      const order: OrderViewModel = {
        id: '1',
        accountNo: 'test',
        billingAddress: 'test',
        bomName: 'test',
        contactEmails: [],
        internalNotes: 'test',
        isEmailToSupplier: false,
        projectName: 'test',
        purchaseOrderNo: 'test',
        requiredByDate: undefined,
        shippingAddress: 'test',
        status: OrderStatusEnum.Draft,
        supplierName: 'test',
        totalOrderCost: 0,
        totalOrderQuantity: 0,
      };
      actions$.next(OrdersActions.saveOrder({ order: order, bomOrderLines: [] }));

      expect(emits[0]).toEqual(OrdersActions.saveOrderFailure());
    });

    it('should return an action when save order throws an error', () => {
      const orderService = TestBed.inject(OrderService);
      const orderToSave: SaveOrderRequest = {
        id: '1',
        isEmailToSupplier: false,
        requiredByDate: undefined,
        shippingAddress: 'test',
        status: OrderStatusEnum.Draft,
        contactEmails: [],
        internalNotes: 'test',
        bomOrderLines: [],
      };
      spyOn(orderService, 'saveOrder').withArgs(orderToSave).and.returnValue(throwError('error'));

      const effects = TestBed.inject(OrdersEffects);
      const emits = [];
      effects.saveOrder$.subscribe((result) => emits.push(result));

      const order: OrderViewModel = {
        id: '1',
        accountNo: 'test',
        billingAddress: 'test',
        bomName: 'test',
        contactEmails: [],
        internalNotes: 'test',
        isEmailToSupplier: false,
        projectName: 'test',
        purchaseOrderNo: 'test',
        requiredByDate: undefined,
        shippingAddress: 'test',
        status: OrderStatusEnum.Draft,
        supplierName: 'test',
        totalOrderCost: 0,
        totalOrderQuantity: 0,
      };
      actions$.next(OrdersActions.saveOrder({ order: order, bomOrderLines: [] }));

      expect(emits[0]).toEqual(OrdersActions.saveOrderFailure());
    });
  });

  describe('loadOrder$', () => {
    it('should return an action when load order got success', () => {
      const orderView: OrderViewModel = {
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
      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'getOrderById').withArgs('1').and.returnValue(of(orderView));
      spyOn(orderService, 'getOrderLinesByOrderId').withArgs('1').and.returnValue(of(orderLineViews));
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
          orderView,
          orderLineViews,
        })
      );
    });

    it('should return failure action when get order by id got failure', () => {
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
      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'getOrderById').withArgs('1').and.returnValue(throwError('error'));
      spyOn(orderService, 'getOrderLinesByOrderId').withArgs('1').and.returnValue(of(orderLineViews));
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
      const orderView: OrderViewModel = {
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
      };
      const orderService = TestBed.inject(OrderService);
      spyOn(orderService, 'getOrderById').withArgs('1').and.returnValue(of(orderView));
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
      const orderLines: OrderLineViewModel[] = [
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
      ];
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
      const orderLines: OrderLineViewModel[] = [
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
      ];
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
