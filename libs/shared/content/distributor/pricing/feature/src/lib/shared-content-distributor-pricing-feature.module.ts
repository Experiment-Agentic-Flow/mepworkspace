import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DistributorPricingComponent } from './containers/distributor-pricing/distributor-pricing.component';
import { Route, RouterModule } from '@angular/router';
import { PriceSettingsComponent } from './components/price-settings/price-settings.component';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { PriceResultsComponent } from './components/price-results/price-results.component';

export const distributorsPricingFeatureRoutes: Route[] = [
  {
    path: '',
    component: DistributorPricingComponent,
    children: [
      {
        path: '',
        component: PriceSettingsComponent,
      },
      {
        path: 'summary/pricing/price-results',
        component: PriceResultsComponent,
      }
    ],
  },
];
@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(distributorsPricingFeatureRoutes),
    TranslocoModule,
    SharedUserInterfaceMepGridModule,
    SharedUiModule,
  ],
  declarations: [DistributorPricingComponent, PriceSettingsComponent, PriceResultsComponent],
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
