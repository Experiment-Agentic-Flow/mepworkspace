import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { SignalREffects } from 'ngrx-signalr-core';
import { TakeoffOrchestratorEffects } from './+state/takeoff-orchestrator.effects';
import { takeoffOrchestratorReducer, TAKEOFFORCHESTRATOR_KEY } from './+state/takeoff-orchestrator.reducer';
import { TakeoffOrchestratorConfig } from './config/takeoff-orchestrator.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(TAKEOFFORCHESTRATOR_KEY, takeoffOrchestratorReducer),
    EffectsModule.forFeature([SignalREffects, TakeoffOrchestratorEffects]),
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
