import { TestBed } from '@angular/core/testing';
import { CreateOrdersRequest } from '@hcworkspace/sxui/orders/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';

import * as OrdersActions from './orders.actions';
import { OrdersFacade } from './orders.facade';
import { OrdersPartialState, initialState } from './orders.reducer';

describe('OrdersFacade', () => {
  let store: MockStore<OrdersPartialState>;
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [OrdersFacade, provideMockStore({ initialState }), provideMockActions(() => actions$)],
    });
    store = TestBed.inject(Store) as MockStore<OrdersPartialState>;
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

  describe('isCreateOrdersSuccess$', () => {
    it('should capture create orders success action', () => {
      const subject = TestBed.inject(OrdersFacade);
      const emits: any[] = [];
      subject.isCreateOrdersSuccess$.subscribe((success) => emits.push(success));

      actions$.next(OrdersActions.createOrdersSuccess({ orderHeaderIds: ['1', '2'] }));

      expect(emits[0]).toEqual(OrdersActions.createOrdersSuccess({ orderHeaderIds: ['1', '2'] }));
    });
  });

  describe('isCreateOrdersFailure$', () => {
    it('should capture create orders failure action', () => {
      const subject = TestBed.inject(OrdersFacade);
      const emits: any[] = [];
      subject.isCreateOrdersFailure$.subscribe(() => emits.push('failure'));

      actions$.next(OrdersActions.createOrdersFailure());

      expect(emits[0]).toEqual('failure');
    });
  });
});
