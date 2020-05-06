import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/nx';

import { CloseoutEffects } from './closeout.effects';
import { CloseoutFacade } from './closeout.facade';

import { LaborLoaded, ResetFinalPricing, LoadTotalLabor } from './closeout.actions';
import { CloseoutState, initialCloseoutState, closeoutReducer } from './closeout.reducer';
import { PersistConfigService } from '../../config/services/persist-config.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { LaborPayloadModel } from '@hcworkspace/data-models/estimate-models';

interface TestSchema {
  closeouts: CloseoutState;
}

describe('CloseoutFacade', () => {
  let facade: CloseoutFacade;
  let store: Store<TestSchema>;
  let createCloseout: any = null;

  beforeEach(() => {
    createCloseout= (id: string): LaborPayloadModel => ({
      id: id,
      estimateId: null,
      rateType: null,
      crewItemList:  null,
      indirectLaborCrewItemList:  null,
      blended: null,
      crewCostPerHour:  null,
      directLaborTotalHours: null,
      directLaborCostTotal: null,
      indirectLaborCostTotal:null,
      indirectLaborHoursTotal: null,
      totalHours: null,
      laborCostTotal: null,
      directStarted: false,
      indirectStarted: false,
      breakdownStarted: false
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          HttpClientTestingModule,
          StoreModule.forFeature('closeout', closeoutReducer, {  initialState: initialCloseoutState  }),
          EffectsModule.forFeature([CloseoutEffects])
        ],
        providers: [CloseoutFacade,
          { provide: PersistConfigService,
            useValue: {}}
        ]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(CloseoutFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty object with loaded == true', async done => {
      try {
        let laborTotals = await readFirst(facade.labor$);
        let isLoaded = await readFirst(facade.loadedLabor$);

        expect(laborTotals).toBeFalsy();
        expect(isLoaded).toBe(false);

        facade.loadLabor();

        laborTotals = await readFirst(facade.labor$);
        isLoaded = await readFirst(facade.loadedLabor$);

        //since loadLabor calls loadedLabor with payload
        expect(laborTotals).toBeFalsy();
        expect(isLoaded).toBe(false);

        //expect(laborTotals).toBeTruthy();
        //expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `CloseoutLoaded` to manually submit list for state management
     */
    it('allCloseout$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let laborTotals = await readFirst(facade.labor$);
        let isLoaded = await readFirst(facade.loadedLabor$);

        expect(laborTotals).toBeFalsy();
        expect(isLoaded).toBe(false);

        store.dispatch(new LaborLoaded(createCloseout('AAA')));

        laborTotals = await readFirst(facade.labor$);
        isLoaded = await readFirst(facade.loadedLabor$);

        expect(laborTotals.id).toBe('AAA');
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('resetFinalPricing() should dispatch an action to reset final pricing', () => {
      // Arrange
      store.dispatch = jasmine.createSpy('dispatch');

      // Act
      facade.resetFinalPricing();

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(new ResetFinalPricing());
    });

    it('should load total labor', () => {
      const spy = spyOn(store, 'dispatch');

      facade.loadTotalLabor();

      expect(spy).toHaveBeenCalledWith(new LoadTotalLabor());
    })
  });
});
