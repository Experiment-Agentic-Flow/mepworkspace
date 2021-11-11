import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DistributorPricingComponent } from './containers/distributor-pricing/distributor-pricing.component';
import { Route, RouterModule } from '@angular/router';
import { PriceSettingsComponent } from './components/price-settings/price-settings.component';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { SharedUiModule } from '@hcworkspace/shared/ui';

export const distributorsPricingFeatureRoutes: Route[] = [
  {
    path: '',
    component: DistributorPricingComponent,
    children: [
      {
        path: '',
        component: PriceSettingsComponent,
      },
    ],
  },
];
@NgModule({
  imports: [CommonModule, RouterModule.forChild(distributorsPricingFeatureRoutes), TranslocoModule, SharedUiModule],
  declarations: [DistributorPricingComponent, PriceSettingsComponent],
  providers: [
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
export class SharedContentDistributorPricingFeatureModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}
