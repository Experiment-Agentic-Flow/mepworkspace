import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import { EffectsModule } from '@ngrx/effects';

@NgModule({
  imports: [CommonModule, EffectsModule.forFeature([LoginOrchestrationEffects])],
})
export class SharedApplicationLoginOrchestrationDataAccessModule {}
