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
import { DistributorConfig } from './config/distributor.config';
import { DistributorFilesConfig } from './config/distributor-files.config';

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
    distributorManagerConfig: DistributorManagementConfig,
    distributorConfig: DistributorConfig,
    relationshipConfig: RelationshipManagerConfig,
    contractorConfig: ContractorIntegrationConfig,
    distributorFiles: DistributorFilesConfig,
  ): ModuleWithProviders<SharedContentDistributorManagementDataAccessModule> {
    return {
      ngModule: SharedContentDistributorManagementDataAccessModule,
      providers: [
        { provide: DistributorManagementConfig, useValue: distributorManagerConfig },
        { provide: DistributorConfig, useValue: distributorConfig },
        { provide: RelationshipManagerConfig, useValue: relationshipConfig },
        { provide: ContractorIntegrationConfig, useValue: contractorConfig },
        { provide: DistributorFilesConfig, useValue: distributorFiles }
      ],
    };
  }
}
