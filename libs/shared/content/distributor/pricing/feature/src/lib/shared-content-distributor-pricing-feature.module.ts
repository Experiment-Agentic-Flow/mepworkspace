import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DistributorPricingComponent } from './containers/distributor-pricing/distributor-pricing.component';
import { Route, RouterModule } from '@angular/router';
import { PriceSettingsComponent } from './components/price-settings/price-settings.component';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule} from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { PricingResultsComponent } from './components/pricing-results/pricing-results.component';
import { DxTooltipModule } from 'devextreme-angular';
import { SharedContentDistributorSharedLegacyUiModule } from '@hcworkspace/shared/content/distributor/shared/ui';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { SharedContentDistributorManagementFeatureModule } from '@hcworkspace/shared/content/distributor/management/feature';
import { DistributorPriceCellTemplateComponent } from './templates/distributor-price-cell-template.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedContentDistributorPricingStatusModule } from './shared-content-distributor-pricing-status.module';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { MenuTypeResolverService } from './services/menu-type-resolver.service';
import { PricingResultBreadcrumbResolver } from './services/pricing-results-breadcrumb.resolver';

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
        path: 'pricing-results',
        component: PricingResultsComponent,
        data: {
          breadcrumb: {
            label: (breadcrumb, activatedRouteSnapshot) => {
              console.log(activatedRouteSnapshot.data.breadcrumbData);
              return activatedRouteSnapshot.data.breadcrumbData;
            },
          },
        },
        resolve: {
          menuType: MenuTypeResolverService,
          breadcrumbData: PricingResultBreadcrumbResolver,
        },
      },
    ],
  },
];
@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(distributorsPricingFeatureRoutes),
    TranslocoModule,
    TranslocoLocaleModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    SharedLegacyUiModule,
    DxTooltipModule,
    SharedContentDistributorSharedLegacyUiModule,
    SharedContentDistributorManagementFeatureModule,
    SharedLegacyUtilsCommonModule,
    SharedContentDistributorPricingStatusModule,
    SharedUserInterfaceMepToolbarModule,
  ],
  declarations: [
    DistributorPricingComponent,
    PriceSettingsComponent,
    PricingResultsComponent,
    DistributorPriceCellTemplateComponent,
  ],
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
