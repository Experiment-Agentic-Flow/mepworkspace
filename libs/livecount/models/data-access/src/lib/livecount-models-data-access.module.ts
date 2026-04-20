import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { MODELS_FEATURE_KEY, modelsReducer, initialState as modelsInitialState } from './+state/models.reducer';
import { EffectsModule } from '@ngrx/effects';
import { ModelsEffects } from './+state/models.effects';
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
  providers: [
    { provide: ModelsApi, useExisting: ModelsApiService },
    { provide: ModelsOrchestratorApi, useExisting: ModelsOrchestratorApiService },
  ],
})
export class LivecountModelsDataAccessModule {}
