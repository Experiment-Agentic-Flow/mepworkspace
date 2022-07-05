import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { readFirst } from '@nrwl/angular/testing';
import { NxModule } from '@nrwl/angular';
import { of } from 'rxjs';

import { CostLibrariesEffects } from './costlibraries.effects';
import { CostLibrariesFacade } from './costlibraries.facade';
import {
  CostLibrariesLoaded,
  CreateCostLibrary,
  GetLibraryForSpreadsheet,
  DeleteCostLibrary,
  UpdateCostLibrary,
  LoadCostLibrariesWithCostCenters,
  ClearDeletedLibrary,
  CostLibraryUpdated
} from './costlibraries.actions';
import { CostLibrariesState, CostLibrary, initialState, costLibrariesReducer } from './costlibraries.reducer';
import { CostLibraryService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { TwinePersistConfigService, JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { CostLibraryConfig } from '../../config/cost-library.config';
import { RouterTestingModule } from '@angular/router/testing';

interface TestSchema {
  costlibraries: CostLibrariesState;
}

describe(CostLibrariesFacade.name, () => {
  let facade: CostLibrariesFacade;
  let store: Store<TestSchema>;
  let createCostlibraries;

  beforeEach(() => {
    createCostlibraries = (id: string, name = '', IsOnline: boolean): CostLibrary => ({
      id,
      name: name || `name-${id}`,
      isOnline: false
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('costlibraries', costLibrariesReducer, { initialState }),
          EffectsModule.forFeature([CostLibrariesEffects])
        ],
        providers: [
          CostLibrariesFacade,
          Store,
          CostLibraryService,
          { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://localhost:49792/costlibraries' } }
        ]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [
          HttpClientModule,
          NxModule.forRoot(),
          StoreModule.forRoot({}),
          EffectsModule.forRoot([]),
          CustomFeatureModule
        ]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule, RouterTestingModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(CostLibrariesFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    xit('loadAll() should return empty list', async done => {
      try {
        let list = await readFirst(facade.allCostlibraries$);

        if (list) {
          expect(list.length).toBe(0);
        }

        facade.loadAll();
        // Or use this not to have HttpErrorResponse
        //store.dispatch(new CostLibrariesLoaded([]));
        list = await readFirst(facade.allCostlibraries$);

        if (list) {
          expect(list.length).toBe(0);
        }
        expect(facade.loaded$).toBeTruthy();

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `CostlibrariesLoaded` to manually submit list for state management
     */
    it('allCostlibraries$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allCostlibraries$);
        let isLoaded = await readFirst(facade.loaded$);

        if (list) {
          expect(list.length).toBe(0);
        }
        expect(isLoaded).toBe(false);

        store.dispatch(new CostLibrariesLoaded([createCostlibraries('AAA'), createCostlibraries('BBB')]));

        list = await readFirst(facade.allCostlibraries$);
        isLoaded = await readFirst(facade.loaded$);

        if (list) {
          expect(list.length).toBe(2);
        }
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `CostLibrariesLoaded` to manually submit list for state management
     */
    it('allEstimates$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allCostlibraries$);
        let isLoaded = await readFirst(facade.loaded$);

        if (list) {
          expect(list.length).toBe(0);
        }
        expect(isLoaded).toBe(false);

        store.dispatch(new CostLibrariesLoaded([createCostlibraries('AAA'), createCostlibraries('BBB')]));

        list = await readFirst(facade.allCostlibraries$);
        isLoaded = await readFirst(facade.loaded$);

        if (list) {
          expect(list.length).toBe(2);
        }
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('updatedLibrary$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.updatedLibrary$);

        if (list) {
          expect(list.length).toBe(0);
        }

        store.dispatch(new CostLibraryUpdated([createCostlibraries('AAA')]));

        list = await readFirst(facade.updatedLibrary$);

        if (list) {
          expect(list.length).toBeGreaterThan(0);
        }

        done();
      } catch (err) {
        done.fail(err);
      }
    });



    // FIX this:
    // TypeError: Cannot read property 'length' of null
    xit('createCostLibrary should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        const costLibrary = createCostlibraries('Product-AAA');
        facade.createCostLibrary(costLibrary);
        expect(dispatchSpy).toHaveBeenCalledWith(new CreateCostLibrary(costLibrary));
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('getLibraryForSpreadsheet should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.getLibraryForSpreadsheet('1');
        expect(dispatchSpy).toHaveBeenCalledWith(new GetLibraryForSpreadsheet('1'));
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('deleteCostLibrary should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.deleteCostLibrary('2');
        expect(dispatchSpy).toHaveBeenCalledWith(new DeleteCostLibrary('2'));
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('updateCostLibrary should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');
        const patch = new JsonPatch();

        facade.updateCostLibrary('2', patch);
        expect(dispatchSpy).toHaveBeenCalledWith(new UpdateCostLibrary('2', patch));
        done();
      } catch (err) {
        done.fail(err);
      }
    });

    it('costLibrariesWithCostCenters should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.costLibrariesWithCostCenters();
        expect(dispatchSpy).toHaveBeenCalledWith(new LoadCostLibrariesWithCostCenters());
        done();
      } catch (err) {
        done.fail(err);
      }
    });
    it('clearDeletedLibrary should dispatch appropriate action', async done => {
      try {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');

        facade.clearDeletedLibrary();
        expect(dispatchSpy).toHaveBeenCalledWith(new ClearDeletedLibrary());
        done();
      } catch (err) {
        done.fail(err);
      }
    });
  });
});

export class CostLibrariesFacadeStub {
  static provide() { return { provide: CostLibrariesFacade, useFactory: () => new CostLibrariesFacadeStub() } }

  // TODO: Finish
  get allCostlibraries$() { return of([]) }
  get costlibrariesWithCostCenters$() { return of([]) }
  updateCostLibrary() {}
  deleteCostLibrary() {}
  loadAll() {}
  costLibrariesWithCostCenters() {}
}