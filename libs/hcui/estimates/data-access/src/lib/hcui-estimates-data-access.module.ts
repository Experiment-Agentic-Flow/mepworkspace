import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { SharedEstimatesDataAccessModule } from '@hcworkspace/shared/estimating/estimates/data-access';
import { SharedEstimatesModelModule } from '@hcworkspace/shared/estimating/estimates/model';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { HcuiEstimatesEffects } from './+state/estimates.effects';
import { HcuiEstimatesFacade } from './+state/estimates.facade';
import { ESTIMATES_FEATURE_KEY, hcuiInitialState, reducer } from './+state/estimates.reducer';
import { SignalREffects } from 'ngrx-signalr-core';
import { CopyJobOrchestratorConfig } from './config/copyjob-orchestrator.config';

@NgModule({
  imports: [
    CommonModule,
    SharedEstimatesModelModule,
    SharedEstimatesDataAccessModule,
    StoreModule.forFeature(ESTIMATES_FEATURE_KEY, reducer, { initialState: hcuiInitialState }),
    EffectsModule.forFeature([HcuiEstimatesEffects, SignalREffects]),
  ],
  providers: [HcuiEstimatesFacade],
  exports: [SharedEstimatesModelModule, SharedEstimatesDataAccessModule],
})
export class HcuiEstimatesDataAccessModule {
  static forRoot(config: CopyJobOrchestratorConfig): ModuleWithProviders<HcuiEstimatesDataAccessModule> {
    return {
      ngModule: HcuiEstimatesDataAccessModule,
      providers: [{ provide: CopyJobOrchestratorConfig, useValue: config }],
    };
  }
}
