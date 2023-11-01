import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromManageContractors from './+state/manage-contractors.reducer';
import { ManageContractorsEffects } from './+state/manage-contractors.effects';
import { ManageContractorsFacade } from './+state/manage-contractors.facade';
import { ContractorsManagerDataAccessConfig } from './config/contractors-manager-data-access.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromManageContractors.MANAGE_CONTRACTORS_FEATURE_KEY, fromManageContractors.manageContractorsReducer),
    EffectsModule.forFeature([ManageContractorsEffects]),
  ],
  providers: [ManageContractorsFacade],
})
export class SxuiManageContractorsDataAccessModule {
  static forRoot(contractorsManagerConfig: ContractorsManagerDataAccessConfig): ModuleWithProviders<SxuiManageContractorsDataAccessModule> {
    return {
      ngModule: SxuiManageContractorsDataAccessModule,
      providers: [
        { provide: ContractorsManagerDataAccessConfig, useValue: contractorsManagerConfig }
      ],
    };
  };
}
