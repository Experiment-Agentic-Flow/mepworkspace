import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';

import * as fromDistributorManagement from './+state/distributor-management.reducer';
import { DistributorManagementEffects } from './+state/distributor-management.effects';
import { DistributorManagementFacade } from './+state/distributor-management.facade';
import { DistributorManagementConfig } from './config/distributor-management.config';
import { ContractorIntegrationConfig } from './config/contractor-integration.config';
import { RelationshipManagerConfig } from './config/relationship-manager.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      fromDistributorManagement.DISTRIBUTOR_MANAGEMENT_FEATURE_KEY,
      fromDistributorManagement.distributorManagementReducer
    ),
    EffectsModule.forFeature([DistributorManagementEffects])
  ],
  providers: [
    DistributorManagementFacade
  ],
})
export class SharedContentDistributorManagementDataAccessModule {
  static forRoot(
    distributorConfig: DistributorManagementConfig,
    relationshipConfig: RelationshipManagerConfig,
    contractorConfig: ContractorIntegrationConfig,
  ): ModuleWithProviders<SharedContentDistributorManagementDataAccessModule> {
    return {
      ngModule: SharedContentDistributorManagementDataAccessModule,
      providers: [
        { provide: DistributorManagementConfig, useValue: distributorConfig },
        { provide: RelationshipManagerConfig, useValue: relationshipConfig },
        { provide: ContractorIntegrationConfig, useValue: contractorConfig }
      ],
    };
  }
}
