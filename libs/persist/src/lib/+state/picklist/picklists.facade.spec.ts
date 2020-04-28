import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/nx';

import { PicklistsEffects } from './picklists.effects';
import { PicklistsFacade } from './picklists.facade';

import { PicklistsLoaded, SelectedItemPriceLoaded, StartGettingPricing, ResetSelectedSize } from './picklists.actions';
import { PicklistsState, initialPicklistState, picklistsReducer, SystemSetupViewModel } from './picklists.reducer';
import { of } from 'rxjs';
import { PersistConfigService } from '../../config/services/persist-config.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { LoggerConfigService } from '@hcworkspace/logger';
import { initialStateEst, estimatesReducer } from './../estimates/estimates/estimates.reducer';
import { ItemService } from './../../item/services/item.service';
import { MepFeatureConfigService } from 'libs/mepfeature/src/lib/config/MepFeatureConfigService';
import { ScheduleItemsFacade } from '@hcworkspace/schedule-items';
import { LicenseFacade } from '../license/license.facade';

interface TestSchema {
  picklists: PicklistsState;
}

describe('PicklistsFacade', () => {
  let facade: PicklistsFacade;
  let store: Store<TestSchema>;
  let createPicklists;
  createPicklists = (id: string, name = ''): SystemSetupViewModel => ({
    id: id,
    context: null,
    estimateId: null,
    name: name,
    color: null,
    measurementSystem: null,
    createdDate: null,
    modifiedDate: null,
    delete: false,
    pickLists: [],
    update: false, // used in app to indicate if this object is in update mode
    jobItem: false,
    originalSeedSystemId: null,
    discriminator: null
  });

  const itemServiceStub: ItemService = <any>{
    getEstimateSystemSetupForEstimate(){
      return of([]);
    }
  }

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('picklists', picklistsReducer, { initialState: initialPicklistState }),
          StoreModule.forFeature('estimates', estimatesReducer, { initialState: initialStateEst }),
          EffectsModule.forFeature([PicklistsEffects]),
          HttpClientTestingModule
        ],
        providers: [
        PicklistsFacade,
        { provide: ItemService, useFactory: () => itemServiceStub },
        { provide: PersistConfigService, useValue: {} },
        { provide: LoggerConfigService, useValue: {} },
        { provide: MepFeatureConfigService, useValue: {}},
        { provide: ScheduleItemsFacade, useValue: {} },
        { provide: LicenseFacade, useValue: {} }
      ]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(PicklistsFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async done => {
      try {
        let list = await readFirst(facade.allPicklists$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.loadAll();

        list = await readFirst(facade.allPicklists$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `PicklistsLoaded` to manually submit list for state management
     */
    it('allPicklists$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allPicklists$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(new PicklistsLoaded([createPicklists('AAA'), createPicklists('BBB')]));

        list = await readFirst(facade.allPicklists$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('selectedItemSizeLoaded should dispatch a SelectedItemPriceLoaded action', () => {
      const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

      facade.selectedItemSizeLoaded(<any>{});
      const action = dispatchSpy.calls.first().args[0];

      expect(action).toEqual(jasmine.any(SelectedItemPriceLoaded));
    });

    it('startGettingPricing should dispatch a StartGettingPricing action', () => {
      const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

      facade.startGettingPricing();
      const action = dispatchSpy.calls.first().args[0];

      expect(action).toEqual(jasmine.any(StartGettingPricing));
    });

    it('resetSelectedsize should dispatch a ResetSelectedsize action', () => {
      const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

      facade.resetSelectedSize();
      const action = dispatchSpy.calls.first().args[0];

      expect(action).toEqual(jasmine.any(ResetSelectedSize));
    });
  });
});
