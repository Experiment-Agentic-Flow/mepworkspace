import { EnvironmentProviders, importProvidersFrom, makeEnvironmentProviders } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { WorkPackagesEffects } from './work-packages.effects';
import { WORK_PACKAGES_FEATURE_KEY, workPackagesReducer } from './work-packages.reducer';

export function provideWorkPackagesState(): EnvironmentProviders {
  return makeEnvironmentProviders([
    importProvidersFrom(
      StoreModule.forFeature(WORK_PACKAGES_FEATURE_KEY, workPackagesReducer),
      EffectsModule.forFeature([WorkPackagesEffects])
    ),
  ]);
}
