import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PricingStatusComponent } from './components/pricing-status/pricing-status.component';
import { PricingStatusService } from './services/pricing-status.service';
@NgModule({
  imports: [CommonModule],
  declarations: [PricingStatusComponent],
  exports: [PricingStatusComponent],
  providers: [PricingStatusService],
})
export class SharedContentDistributorPricingStatusModule {
  constructor(_: PricingStatusService) {}
}
