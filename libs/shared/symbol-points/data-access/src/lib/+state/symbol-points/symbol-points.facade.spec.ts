import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { SymbolPointsEntity } from './symbol-points.models';
import { SymbolPointsEffects } from './symbol-points.effects';
import { SymbolPointsFacade } from './symbol-points.facade';

import * as SymbolPointsSelectors from './symbol-points.selectors';
import * as SymbolPointsActions from './symbol-points.actions';
import { SYMBOL_POINTS_FEATURE_KEY, SymbolPointsState, initialState, reducer } from './symbol-points.reducer';
import { of } from 'rxjs/internal/observable/of';
import { EMPTY } from 'rxjs/internal/observable/empty';
import { HttpClientModule } from '@angular/common/http';
interface TestSchema {
  symbolPoints: SymbolPointsState;
}

describe('SymbolPointsFacade', () => {
  let facade: SymbolPointsFacade;
  let store: Store<TestSchema>;
  const createSymbolPointsEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as SymbolPointsEntity);

  beforeEach(() => {});

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forRoot({}),
          EffectsModule.forFeature([SymbolPointsEffects]),HttpClientModule
        ],
        providers: [SymbolPointsFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(SymbolPointsFacade);
    });

    describe('allSymbolPoints$', () => {
      it('should return the allSymbolPoints$', () => {
        const symbolPoints = [{name: 'first'},{name: 'second'}];
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          console.log(selector);
          if (selector === SymbolPointsSelectors.symbolPointsQuery.getSymbolPoints) {
            return of(symbolPoints);
          }
          return EMPTY;
        });
  
        const subject = TestBed.inject(SymbolPointsFacade);
        const emits = [];
        subject.allSymbolPoints$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual(symbolPoints);
      });
    });
    
    it('loadSymbolPointIDs() should dispatch the action loadSymbolPointIDs to load symbol points', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'dispatch');
      const action = SymbolPointsActions.loadSymbolPointIDs();
      const subject = TestBed.inject(SymbolPointsFacade);
      subject.loadSymbolPointIDs();
      expect(mockStore.dispatch).toHaveBeenCalledWith(action);
    })

  });
});
