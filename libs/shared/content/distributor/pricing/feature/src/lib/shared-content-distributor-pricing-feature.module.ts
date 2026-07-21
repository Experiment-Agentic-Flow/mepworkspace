import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DistributorPricingComponent } from './containers/distributor-pricing/distributor-pricing.component';
import { Route, RouterModule } from '@angular/router';
import { PriceSettingsComponent } from './components/price-settings/price-settings.component';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { featureScopeFactory } from './transloco.scope';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { PricingResultsComponent } from './components/pricing-results/pricing-results.component';
import { DxTooltipModule } from 'devextreme-angular';
import { SharedContentDistributorSharedLegacyUiModule } from '@hcworkspace/shared/content/distributor/shared/ui';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { SharedContentDistributorManagementFeatureModule } from '@hcworkspace/shared/content/distributor/management/feature';
import { DistributorPriceCellTemplateComponent } from './templates/distributor-price-cell-template.component';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { SharedContentDistributorPricingStatusModule } from './shared-content-distributor-pricing-status.module';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { MenuTypeResolverService } from './services/menu-type-resolver.service';
import { PricingBreadcrumbResolver } from './services/pricing-breadcrumb-resolver';
import { DistributorStockCellTemplateComponent } from './templates/distributor-stock-cell-template.component';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { AlternatesGroupingTemplateComponent } from './components/pricing-results/templates/alternates-grouping-template.component';
import { ItemDescriptionCellTemplateComponent } from './templates/item-description-cell-template.component';
import { SharedUserInterfaceMepAlternateDialogModule } from '@hcworkspace/shared/user-interface/mep-alternate-dialog';
import { SharedContentDistributorPricingDataAccessModule } from '@hcworkspace/shared/content/distributor/pricing/data-access';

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
              return activatedRouteSnapshot.data.breadcrumbData;
            },
          },
          routeTranslationKey: 'priceResults',
        },
        resolve: {
          menuType: MenuTypeResolverService,
          breadcrumbData: PricingBreadcrumbResolver,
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
    SharedContentDistributorPricingDataAccessModule,
    SharedContentDistributorManagementFeatureModule,
    SharedLegacyUtilsCommonModule,
    SharedContentDistributorPricingStatusModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedUserInterfaceToggleButtonModule,
    SharedUserInterfaceMepAlternateDialogModule,
    DxTooltipModule,
  ],
  declarations: [
    DistributorPricingComponent,
    PriceSettingsComponent,
    PricingResultsComponent,
    DistributorPriceCellTemplateComponent,
    DistributorStockCellTemplateComponent,
    AlternatesGroupingTemplateComponent,
    ItemDescriptionCellTemplateComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedContentDistributorPricingFeatureModule {}
