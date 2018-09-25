import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/nx';

import { EstimatesEffects } from './estimates.effects';
import { EstimatesFacade } from './estimates.facade';

import { estimatesQuery } from './estimates.selectors';
import { LoadEstimates, EstimatesLoaded } from './estimates.actions';
import {
  EstimatesState,
  Estimate,
  initialState,
  estimatesReducer
} from './estimates.reducer';

interface TestSchema {
  estimates: EstimatesState;
}

describe('EstimatesFacade', () => {
  let facade: EstimatesFacade;
  let store: Store<TestSchema>;
  let createEstimates;

  beforeEach(() => {
    createEstimates = (id: string, name: string, createdDate = null, modifiedDate = null, isDeleted = false, systemofM = '', pId: string, eId: string, eName = '', dueDate = null, deletedDate = null): Estimate => ({
      id: id,
      name: name,
      projectId: pId,
      estimateid: eId,
      createdDate: createdDate,
      modifiedDate: modifiedDate,
      isDeleted: isDeleted,
      systemOfMeasurement: systemofM,
      estimatorName: eName,
      dueDate: dueDate,
      deletedDate: deletedDate
    })
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('estimates', estimatesReducer, {
            initialState
          }),
          EffectsModule.forFeature([EstimatesEffects])
        ],
        providers: [EstimatesFacade]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [
          NxModule.forRoot(),
          StoreModule.forRoot({}),
          EffectsModule.forRoot([]),
          CustomFeatureModule
        ]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(EstimatesFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async done => {
      try {
        let list = await readFirst(facade.allEstimates$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.loadAll();

        list = await readFirst(facade.allEstimates$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `EstimatesLoaded` to manually submit list for state management
     */
    it('allEstimates$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allEstimates$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(
          new EstimatesLoaded([createEstimates('AAA'), createEstimates('BBB')])
        );

        list = await readFirst(facade.allEstimates$);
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
