import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SignalREffects } from 'ngrx-signalr-core';
import { DeleteLineItemOrchestratorEffect } from './+state/delete-lineitem/delete-lineitem-orchestrator.effects';
import { EditLineItemOrchestratorEffects } from './+state/edit-lineitem/edit-lineitem-orchestrator.effect';
import { GenerateLineItemOrchestratorEffects } from './+state/generate-lineitem/generate-lineitem-orchestrator.effect';
import { ScaleChangeOrchestratorEffects } from './+state/scale-change/scale-change-orchestrator.effects';
import { TakeoffOrchestratorEffects } from './+state/takeoff-orchestrator.effects';
import { TAKEOFFORCHESTRATOR_KEY, takeoffOrchestratorReducer } from './+state/takeoff-orchestrator.reducer';
import { TakeoffOrchestratorConfig } from './config/takeoff-orchestrator.config';
import { featureScopeFactory } from './transloco.scope';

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
      DeleteLineItemOrchestratorEffect,
    ]),
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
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
