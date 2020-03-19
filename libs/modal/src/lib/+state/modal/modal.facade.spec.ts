import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { ModalEffects } from './modal.effects';
import { ModalFacade } from './modal.facade';

import { modalQuery } from './modal.selectors';
import { LoadModal, ModalLoaded } from './modal.actions';
import { ModalState, Entity, initialState, reducer } from './modal.reducer';

interface TestSchema {
  modal: ModalState;
}

describe('ModalFacade', () => {
  let facade: ModalFacade;
  let store: Store<TestSchema>;
  let createModal;

  beforeEach(() => {
    createModal = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [StoreModule.forFeature('modal', reducer, { initialState }), EffectsModule.forFeature([ModalEffects])],
        providers: [ModalFacade]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(ModalFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async done => {
      try {
        let list = await readFirst(facade.allModal$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.loadAll();

        list = await readFirst(facade.allModal$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `ModalLoaded` to manually submit list for state management
     */
    it('allModal$ should return the loaded list; and loaded flag == true', async done => {
      try {
        let list = await readFirst(facade.allModal$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        store.dispatch(new ModalLoaded([createModal('AAA'), createModal('BBB')]));

        list = await readFirst(facade.allModal$);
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
