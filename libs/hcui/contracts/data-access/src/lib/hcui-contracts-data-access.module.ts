import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { ContractsService } from './services/contracts.service';
import { ContractsEffects } from './+state/contracts.effects';
import { contractsReducer, CONTRACTS_FEATURE_KEY, initialContractsState } from './+state/contracts.reducer';
import { ContractsDataAccessConfig } from './config/contracts.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(CONTRACTS_FEATURE_KEY, contractsReducer, { initialState: initialContractsState }),
    EffectsModule.forFeature([ContractsEffects])
  ],
  providers: [ContractsService]
})
export class HcuiContractsDataAccessModule {
  static forRoot(config: ContractsDataAccessConfig): ModuleWithProviders<HcuiContractsDataAccessModule> {
    return {
      ngModule: HcuiContractsDataAccessModule,
      providers: [{ provide: ContractsDataAccessConfig, useValue: config }],
    };
  }
}
