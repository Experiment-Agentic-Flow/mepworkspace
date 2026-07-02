import { EnvironmentProviders, importProvidersFrom, makeEnvironmentProviders } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { ProjectModelsEffects } from './project-models.effects';
import { PROJECT_MODELS_FEATURE_KEY, projectModelsReducer } from './project-models.reducer';

export function provideProjectModelsState(): EnvironmentProviders {
  return makeEnvironmentProviders([
    importProvidersFrom(
      StoreModule.forFeature(PROJECT_MODELS_FEATURE_KEY, projectModelsReducer),
      EffectsModule.forFeature([ProjectModelsEffects]),
    ),
  ]);
}
