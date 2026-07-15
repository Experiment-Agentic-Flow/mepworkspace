import { EnvironmentProviders, importProvidersFrom, makeEnvironmentProviders } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { AssembliesEffects } from './assemblies.effects';
import { ASSEMBLIES_FEATURE_KEY, assembliesReducer } from './assemblies.reducer';

export function provideAssembliesState(): EnvironmentProviders {
  return makeEnvironmentProviders([
    importProvidersFrom(
      StoreModule.forFeature(ASSEMBLIES_FEATURE_KEY, assembliesReducer),
      EffectsModule.forFeature([AssembliesEffects]),
    ),
  ]);
}
