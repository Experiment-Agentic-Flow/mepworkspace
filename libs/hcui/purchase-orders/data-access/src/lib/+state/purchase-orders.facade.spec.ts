import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { PurchaseOrdersEntity } from './purchase-orders.models';
import { PurchaseOrdersEffects } from './purchase-orders.effects';
import { PurchaseOrdersFacade } from './purchase-orders.facade';

import * as PurchaseOrdersSelectors from './purchase-orders.selectors';
import * as PurchaseOrdersActions from './purchase-orders.actions';
import { PURCHASE_ORDERS_FEATURE_KEY, State, initialState, reducer } from './purchase-orders.reducer';

interface TestSchema {
  purchaseOrders: State;
}

describe('PurchaseOrdersFacade', () => {
  let facade: PurchaseOrdersFacade;
  let store: Store<TestSchema>;
  const createPurchaseOrdersEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as PurchaseOrdersEntity);

  beforeEach(() => {});

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(PURCHASE_ORDERS_FEATURE_KEY, reducer),
          EffectsModule.forFeature([PurchaseOrdersEffects]),
        ],
        providers: [PurchaseOrdersFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(PurchaseOrdersFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async (done) => {
      try {
        let list = await readFirst(facade.allPurchaseOrders$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.dispatch(PurchaseOrdersActions.loadPurchaseOrders());

        list = await readFirst(facade.allPurchaseOrders$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `loadPurchaseOrdersSuccess` to manually update list
     */
    it('allPurchaseOrders$ should return the loaded list; and loaded flag == true', async (done) => {
      try {
        let list = await readFirst(facade.allPurchaseOrders$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.dispatch(
          PurchaseOrdersActions.loadPurchaseOrdersSuccess({
            purchaseOrders: [createPurchaseOrdersEntity('AAA'), createPurchaseOrdersEntity('BBB')],
          })
        );

        list = await readFirst(facade.allPurchaseOrders$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });
  });
});
