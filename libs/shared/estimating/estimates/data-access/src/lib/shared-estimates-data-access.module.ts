import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EstimatesFacade } from './+state/estimates.facade';

@NgModule({
  imports: [CommonModule],
  providers: [EstimatesFacade],
})
export class SharedEstimatesDataAccessModule {}
