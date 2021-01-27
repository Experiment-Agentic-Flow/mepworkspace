import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { PurchaseOrdersEffects } from './purchase-orders.effects';
import * as PurchaseOrdersActions from './purchase-orders.actions';

describe('PurchaseOrdersEffects', () => {
  let actions: Observable<any>;
  let effects: PurchaseOrdersEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [PurchaseOrdersEffects, DataPersistence, provideMockActions(() => actions), provideMockStore()],
    });

    effects = TestBed.get(PurchaseOrdersEffects);
  });

  describe('loadPurchaseOrders$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: PurchaseOrdersActions.loadPurchaseOrders() });

      const expected = hot('-a-|', { a: PurchaseOrdersActions.loadPurchaseOrdersSuccess({ purchaseOrders: [] }) });

      expect(effects.loadPurchaseOrders$).toBeObservable(expected);
    });
  });
});
