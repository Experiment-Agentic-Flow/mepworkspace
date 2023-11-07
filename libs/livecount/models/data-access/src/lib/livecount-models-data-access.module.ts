import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { MODELS_FEATURE_KEY, modelsReducer, initialState as modelsInitialState } from './+state/models.reducer';
import { EffectsModule } from '@ngrx/effects';
import { ModelsEffects } from './+state/models.effects';
import { Models3DConfig } from './config/models.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(MODELS_FEATURE_KEY, modelsReducer, { initialState: modelsInitialState }),
    EffectsModule.forFeature([ModelsEffects]),
  ],
})
export class LivecountModelsDataAccessModule {
  static forRoot(config: Models3DConfig): ModuleWithProviders<LivecountModelsDataAccessModule> {
    return {
      ngModule: LivecountModelsDataAccessModule,
      providers: [{ provide: Models3DConfig, useValue: config }],
    };
  }
}
