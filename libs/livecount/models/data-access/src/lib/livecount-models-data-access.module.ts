import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { MODELS_FEATURE_KEY, modelsReducer, initialState as modelsInitialState } from './+state/models.reducer';
import { EffectsModule } from '@ngrx/effects';
import { ModelsEffects } from './+state/models.effects';
import { Models3DConfig } from './config/models.config';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { ModelsApiService } from './api-services/models-api.service';
import { ModelsOrchestratorApi } from '@hcworkspace/livecount/models/api';
import { ModelsOrchestratorApiService } from './api-services/models-orchestrator-api.service';
import { ModelsOrchestratorEffects } from './+state/models-orchestrator/models-orchestrator.effects';
import { SignalREffects } from 'ngrx-signalr-core';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(MODELS_FEATURE_KEY, modelsReducer, { initialState: modelsInitialState }),
    EffectsModule.forFeature([SignalREffects, ModelsEffects, ModelsOrchestratorEffects]),
  ],
})
export class LivecountModelsDataAccessModule {
  static forRoot(config: Models3DConfig): ModuleWithProviders<LivecountModelsDataAccessModule> {
    return {
      ngModule: LivecountModelsDataAccessModule,
      providers: [
        { provide: Models3DConfig, useValue: config },
        { provide: ModelsApi, useExisting: ModelsApiService },
        { provide: ModelsOrchestratorApi, useExisting: ModelsOrchestratorApiService },
      ],
    };
  }
}
