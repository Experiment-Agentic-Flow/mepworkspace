import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { NxModule } from '@nrwl/angular';
import { AppconfigEffects } from './appconfig.effects';
import { AppconfigFacade } from './appconfig.facade';
import { AppconfigState, appConfigInitialState, reducer } from './appconfig.reducer';
import { SetNavMenuExpand } from './appconfig.actions';
import { readFirst } from '@nrwl/angular/testing';

interface TestSchema {
  appconfig: AppconfigState;
}

describe('AppconfigFacade', () => {
  let facade: AppconfigFacade;
  let store: Store<TestSchema>;
  let dispatchSpy: jasmine.Spy;

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('appconfig', reducer, { initialState: appConfigInitialState }),
          EffectsModule.forFeature([AppconfigEffects])
        ],
        providers: [AppconfigFacade]
      })
      class CustomFeatureModule { }

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule { }
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(AppconfigFacade);
      dispatchSpy = spyOn(store, 'dispatch');
    });

    it('clearRestoredUnit should dispatch appropriate action', async done => {
      try {
        facade.setNavMenuExpand(true);
        expect(dispatchSpy).toHaveBeenCalledWith(new SetNavMenuExpand(true));
        const isExpand = await readFirst(facade.navMenuExpand$);

        expect(isExpand).toBe(true);
        done();
      } catch (err) {
        done.fail(err);
      }
    });
  });
});
