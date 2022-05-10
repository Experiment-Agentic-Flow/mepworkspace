/* TODO: Revisit Angular 11
import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { FeatureEffects } from './feature.effects';
import { FeatureFacade } from './feature.facade';

import { FeatureState, featureInitialState, featureReducer } from './feature.reducer';
import { of } from 'rxjs';
import { MepFeatureService } from '@twineworkspace/mepfeature';

interface TestSchema {
  feature: FeatureState;
}

describe('undefined mepFeatureFlag', () => {
  let facade: FeatureFacade;
  let store: Store<TestSchema>;

  beforeEach(() => {

    const featureAPI: MepFeatureService = <any>{
      get mepFeatureFlags$() { return of(undefined); }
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

    store = TestBed.inject(Store);
    facade = TestBed.inject(FeatureFacade);
  });

  it('featureFlagData$ should return undefined', async () => {
    const emits = [];
    facade.featureFlagData$.subscribe(data => emits.push(data));
    expect(emits.length).toEqual(1);
    expect(emits[0]['Twine_Estimate']).toEqual(false);
  });
});

describe('used in NgModule', () => {
  let facade: FeatureFacade;
  let store: Store<TestSchema>;

  beforeEach(() => {

    const featureAPI: MepFeatureService = <any>{
      get mepFeatureFlags$() { return of(['Twine_Estimate']); }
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

    store = TestBed.inject(Store);
    facade = TestBed.inject(FeatureFacade);
  });

  it('featureFlagData$ should return an observable of the feature flags for the current user', async () => {
    const emits = [];
    facade.featureFlagData$.subscribe(data => emits.push(data));
    expect(emits.length).toEqual(1);
    expect(emits[0]['Twine_Estimate']).toEqual(true);
  });
});
*/