import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { FeatureEffects } from './feature.effects';
import { FeatureFacade } from './feature.facade';

import { featureQuery } from './feature.selectors';
import { RequestFeatureFlags, FeatureFlagSuccess } from './feature.actions';
import { FeatureState, Entity, featureInitialState, featureReducer } from './feature.reducer';
import { of } from 'rxjs';
import { MepFeatureService } from '@hcworkspace/mepfeature';
import { FeatureToggleData } from '../../feature/models/FeatureToggleData';

interface TestSchema {
  feature: FeatureState;
}

describe('FeatureFacade', () => {
  let facade: FeatureFacade;
  let store: Store<TestSchema>;
  let createFeature;

  beforeEach(() => {
    createFeature = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('used in NgModule', () => {
    beforeEach(() => {

      const featureAPI: MepFeatureService = <any>{
        get mepFeatureFlags$() { return of(['Twine_System_Units', 'Twine_System_Wbs', 'Twine_System_General', 'Twine_Estimate']); }
      }

      @NgModule({
        imports: [
          StoreModule.forFeature('feature', featureReducer, { initialState: featureInitialState }),
          EffectsModule.forFeature([FeatureEffects])
        ],
        providers: [FeatureFacade,
          { provide: MepFeatureService, useFactory: () => featureAPI },
        ]
      })
      class CustomFeatureModule { }

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule { }
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(FeatureFacade);
    });

    it('featureFlagData$ should return an observable of the feature flags for the current user', async () => {
      const mockStore = TestBed.get(Store);
      spyOn(mockStore, 'select').and.callFake(selector => {
        if (selector === featureQuery.featureFlagData) {
          return of({ feature_flag: true });
        }
      });

      facade = TestBed.get(FeatureFacade);

      const emits = [];
      facade.featureFlagData$.subscribe(data => emits.push(data));
      expect(emits.length).toEqual(1);
    });
  });
});
