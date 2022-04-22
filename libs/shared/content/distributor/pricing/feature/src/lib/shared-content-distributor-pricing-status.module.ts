import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PricingStatusComponent } from './components/pricing-status/pricing-status.component';
import { PricingStatusService } from './services/pricing-status.service';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';

@NgModule({
  imports: [CommonModule, TranslocoModule, TranslocoLocaleModule],
  declarations: [PricingStatusComponent],
  exports: [PricingStatusComponent],
  providers: [
    PricingStatusService,
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeName,
        loader: scopeLoader,
      },
      multi: true,
    },
  ],
})
export class SharedContentDistributorPricingStatusModule {
  constructor(_: PricingStatusService) {}

  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}
