import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PricingStatusComponent } from './components/pricing-status/pricing-status.component';

@NgModule({
  imports: [CommonModule],
  declarations: [PricingStatusComponent],
  exports: [PricingStatusComponent],
})
export class SharedContentDistributorPricingStatusFeatureModule {}
