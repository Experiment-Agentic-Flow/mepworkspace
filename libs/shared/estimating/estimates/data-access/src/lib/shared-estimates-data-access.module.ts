import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EstimatesFacade } from './+state/estimates.facade';
import { EstimatesApiService } from './api-services/estimates-api.service';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
@NgModule({
  imports: [CommonModule],
  providers: [EstimatesFacade, { provide: EstimatesApi, useExisting: EstimatesApiService }],
})
export class SharedEstimatesDataAccessModule {}
