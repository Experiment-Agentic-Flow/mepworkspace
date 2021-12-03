import { SharedGainsightDataAccessModule } from '@hcworkspace/shared/gainsight/data-access';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';

@NgModule({
  imports: [CommonModule, SharedGainsightDataAccessModule],
  exports: [SharedGainsightDataAccessModule],
})
export class GainsightModule {}
