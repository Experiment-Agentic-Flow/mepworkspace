import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromManageContractors from './+state/manage-contractors.reducer';
import { ManageContractorsEffects } from './+state/manage-contractors.effects';
import { ManageContractorsFacade } from './+state/manage-contractors.facade';
import { ContractorConfig } from './config/contractor.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromManageContractors.MANAGE_CONTRACTORS_FEATURE_KEY, fromManageContractors.manageContractorsReducer),
    EffectsModule.forFeature([ManageContractorsEffects]),
  ],
  providers: [ManageContractorsFacade],
})
export class SxuiManageContractorsDataAccessModule {
  static forRoot(contractorConfig: ContractorConfig): ModuleWithProviders<SxuiManageContractorsDataAccessModule> {
    return {
      ngModule: SxuiManageContractorsDataAccessModule,
      providers: [
        { provide: ContractorConfig, useValue: contractorConfig }
      ],
    };
  };
}
