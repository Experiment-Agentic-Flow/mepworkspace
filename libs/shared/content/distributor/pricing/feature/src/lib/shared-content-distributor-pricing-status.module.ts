import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PricingStatusComponent } from './components/pricing-status/pricing-status.component';
import { PricingStatusService } from './services/pricing-status.service';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import { SharedContentDistributorPricingDataAccessModule } from '@hcworkspace/shared/content/distributor/pricing/data-access';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    SharedContentDistributorPricingDataAccessModule
  ],
  declarations: [PricingStatusComponent],
  exports: [PricingStatusComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedContentDistributorPricingStatusModule {
  constructor(_: PricingStatusService) {}
}
