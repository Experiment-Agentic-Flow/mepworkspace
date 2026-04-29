import { EnvironmentProviders, importProvidersFrom, makeEnvironmentProviders } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { WorkPackagesEffects } from './work-packages.effects';
import { WORK_PACKAGES_FEATURE_KEY, workPackagesReducer } from './work-packages.reducer';

export function provideWorkPackagesState(): EnvironmentProviders {
  return makeEnvironmentProviders([
    // Bridge NgModule root store with route-level lazy feature registration.
    importProvidersFrom(
      StoreModule.forFeature(WORK_PACKAGES_FEATURE_KEY, workPackagesReducer),
      EffectsModule.forFeature([WorkPackagesEffects]),
    ),
  ]);
}
