import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedEstimatesModelModule } from '@hcworkspace/shared/estimating/estimates/model';

@NgModule({
  imports: [CommonModule, SharedEstimatesModelModule],
  exports: [SharedEstimatesModelModule],
})
export class HcuiEstimatesModelModule {}
