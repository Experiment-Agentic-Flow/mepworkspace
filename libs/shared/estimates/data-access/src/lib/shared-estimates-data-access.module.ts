import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedMepLicenseV3DataAccessModule } from '@hcworkspace/shared/mep-license-v3/data-access';
import { EstimatesFacade } from './+state/estimates.facade';

@NgModule({
  imports: [CommonModule, SharedMepLicenseV3DataAccessModule],
  providers: [EstimatesFacade],
})
export class SharedEstimatesDataAccessModule {}
