import { WbsOrchestrationEffects } from './data-access/wbs-orchestration.effects';
import { CommonModule } from '@angular/common';
import { EffectsModule } from '@ngrx/effects';
import { NgModule } from '@angular/core';

@NgModule({
  imports: [CommonModule, EffectsModule.forFeature([WbsOrchestrationEffects])],
  providers: [],
})
export class HcuiWbsOrchestrationDataAccessModule {}
