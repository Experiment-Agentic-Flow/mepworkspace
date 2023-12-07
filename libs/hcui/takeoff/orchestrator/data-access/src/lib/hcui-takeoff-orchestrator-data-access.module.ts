import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SignalREffects } from 'ngrx-signalr-core';
import { GenerateLineItemOrchestratorEffects } from './+state/generate-lineitem/generate-lineitem-orchestrator.effect';
import { TakeoffOrchestratorEffects } from './+state/takeoff-orchestrator.effects';
import { takeoffOrchestratorReducer, TAKEOFFORCHESTRATOR_KEY } from './+state/takeoff-orchestrator.reducer';
import { TakeoffOrchestratorConfig } from './config/takeoff-orchestrator.config';
import { EditLineItemOrchestratorEffects } from './+state/edit-lineitem/edit-lineitem-orchestrator.effect';
import { TakeoffOrchestratorBroadcastEffects } from './+state/takeoff-orchestrator-broadcast.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(TAKEOFFORCHESTRATOR_KEY, takeoffOrchestratorReducer),
    EffectsModule.forFeature([
      SignalREffects,
      TakeoffOrchestratorEffects,
      TakeoffOrchestratorBroadcastEffects,
      GenerateLineItemOrchestratorEffects,
      EditLineItemOrchestratorEffects,
    ]),
  ],
})
export class HcuiTakeoffOrchestratorDataAccessModule {
  static forRoot(config: TakeoffOrchestratorConfig): ModuleWithProviders<HcuiTakeoffOrchestratorDataAccessModule> {
    return {
      ngModule: HcuiTakeoffOrchestratorDataAccessModule,
      providers: [{ provide: TakeoffOrchestratorConfig, useValue: config }],
    };
  }
}
