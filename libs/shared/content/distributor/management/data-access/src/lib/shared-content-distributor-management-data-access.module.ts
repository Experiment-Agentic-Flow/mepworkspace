import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';

import * as fromDistributorManagement from './+state/distributor-management.reducer';
import { DistributorManagementEffects } from './+state/distributor-management.effects';
import { DistributorManagementFacade } from './+state/distributor-management.facade';
import { DistributorManagementApi } from '@hcworkspace/shared/content/distributor/management/api';
import { DistributorManagementApiService } from './api-services/distributor-management-api.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      fromDistributorManagement.DISTRIBUTOR_MANAGEMENT_FEATURE_KEY,
      fromDistributorManagement.distributorManagementReducer
    ),
    EffectsModule.forFeature([DistributorManagementEffects]),
  ],
  providers: [
    DistributorManagementFacade,
    { provide: DistributorManagementApi, useExisting: DistributorManagementApiService },
  ],
})
export class SharedContentDistributorManagementDataAccessModule {}
