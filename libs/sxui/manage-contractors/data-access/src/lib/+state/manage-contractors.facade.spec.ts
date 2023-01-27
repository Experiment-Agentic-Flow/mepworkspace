import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { NxModule } from '@nrwl/angular';
import { readFirst } from '@nrwl/angular/testing';

import * as ManageContractorsActions from './manage-contractors.actions';
import { ManageContractorsEffects } from './manage-contractors.effects';
import { ManageContractorsFacade } from './manage-contractors.facade';
import {
  MANAGE_CONTRACTORS_FEATURE_KEY,
  ManageContractorsState,
  initialManageContractorsState,
  manageContractorsReducer,
} from './manage-contractors.reducer';
import * as ManageContractorsSelectors from './manage-contractors.selectors';
import { AssignPopupRequest } from '@hcworkspace/sxui/manage-contractors/model';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
interface TestSchema {
  manageContractors: ManageContractorsState;
}

describe('ManageContractorsFacade', () => {
  let facade: ManageContractorsFacade;
  let store: Store<TestSchema>;
  const createManageContractorsEntity = (id: string, name = ''): ManageContractorsEntity => ({
    id,
    name: name || `name-${id}`,
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ManageContractorsFacade, provideMockStore({  })],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(MANAGE_CONTRACTORS_FEATURE_KEY, manageContractorsReducer),
          EffectsModule.forFeature([ManageContractorsEffects]),
        ],
        providers: [ManageContractorsFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(ManageContractorsFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async () => {
      let list = await readFirst(facade.allManageContractors$);
      let isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      facade.init();

      list = await readFirst(facade.allManageContractors$);
      isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(true);
    });

    /**
     * Use `loadManageContractorsSuccess` to manually update list
     */
    it('allManageContractors$ should return the loaded list; and loaded flag == true', async () => {
      let list = await readFirst(facade.allManageContractors$);
      let isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      store.dispatch(
        ManageContractorsActions.loadManageContractorsSuccess({
          manageContractors: [createManageContractorsEntity('AAA'), createManageContractorsEntity('BBB')],
        })
      );

      list = await readFirst(facade.allManageContractors$);
      isLoaded = await readFirst(facade.loaded$);

      expect(list.length).toBe(2);
      expect(isLoaded).toBe(true);
    });
  });


  describe('open assign popup: ', () => {
    it('should dispatch an action to open assign popup', () => {
      const assignPopupRequest = <AssignPopupRequest> {
        flag: true
      };
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(ManageContractorsFacade);
      subject.openAssignPopUp(assignPopupRequest);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        ManageContractorsActions.openAssignPopUp({
          assignPopupRequest
        })
      );
    });
  });
});
