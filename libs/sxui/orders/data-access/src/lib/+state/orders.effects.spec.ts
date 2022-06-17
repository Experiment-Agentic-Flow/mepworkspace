import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { MockService } from 'ng-mocks';
import { OrderService } from '../services/order.service';
import { OrdersEffects } from './orders.effects';
import * as OrdersActions from './orders.actions';
import { CreateOrdersRequest } from '@hcworkspace/sxui/orders/model';

describe('OrdersEffects', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    const orderServiceStub = MockService(OrderService, {
      createOrders: () => EMPTY,
    });

    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [
        OrdersEffects,
        { provide: OrderService, useFactory: () => orderServiceStub },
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
      const emits: any[] = [];
      effects.createOrders$.subscribe((result) => emits.push(result));

      actions$.next(
        OrdersActions.createOrders({
          createOrdersRequest,
        })
      );

      expect(emits[0]).toEqual(OrdersActions.createOrdersSuccess({ orderHeaderIds: ['1'] }));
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
      const emits: any[] = [];
      effects.createOrders$.subscribe((result) => emits.push(result));

      actions$.next(
        OrdersActions.createOrders({
          createOrdersRequest,
        })
      );

      expect(emits[0]).toEqual(OrdersActions.createOrdersFailure());
    });
  });
});
