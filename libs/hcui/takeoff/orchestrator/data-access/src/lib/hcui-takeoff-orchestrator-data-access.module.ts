import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SignalREffects } from 'ngrx-signalr-core';
import { EditLineItemOrchestratorEffects } from './+state/edit-lineitem/edit-lineitem-orchestrator.effect';
import { GenerateLineItemOrchestratorEffects } from './+state/generate-lineitem/generate-lineitem-orchestrator.effect';
import { ScaleChangeOrchestratorEffects } from './+state/scale-change/scale-change-orchestrator.effects';
import { TakeoffOrchestratorEffects } from './+state/takeoff-orchestrator.effects';
import { TAKEOFFORCHESTRATOR_KEY, takeoffOrchestratorReducer } from './+state/takeoff-orchestrator.reducer';
import { featureScopeFactory } from './transloco.scope';
import { TakeoffOrchestratorApi } from '@hcworkspace/takeoff/orchestrator/api';
import { TakeoffOrchestratorApiService } from './api-service/takeoff-orchestrator-api.service';
import { ConsumeTakeoffOrchestratorCommandsEffects } from './consumers/consume-takeoff-orchestrator-commands.effects';
@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(TAKEOFFORCHESTRATOR_KEY, takeoffOrchestratorReducer),
    EffectsModule.forFeature([
      SignalREffects,
      TakeoffOrchestratorEffects,
      GenerateLineItemOrchestratorEffects,
      EditLineItemOrchestratorEffects,
      ScaleChangeOrchestratorEffects,
      ConsumeTakeoffOrchestratorCommandsEffects,
    ]),
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
    { provide: TakeoffOrchestratorApi, useExisting: TakeoffOrchestratorApiService }
  ],
})
export class HcuiTakeoffOrchestratorDataAccessModule {

}
