import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';
import { WorkPackagesEffects } from './work-packages.effects';
import { WORK_PACKAGES_FEATURE_KEY, workPackagesReducer } from './work-packages.reducer';

export function provideWorkPackagesState(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideState(WORK_PACKAGES_FEATURE_KEY, workPackagesReducer),
    provideEffects(WorkPackagesEffects),
  ]);
}