import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { SummaryComponent } from './containers/summary.component';
import { SummaryNewComponent } from './containers/summary-new.component';
import { PricedItemsComponent } from './components/priced-items/priced-items.component';
import { SummaryNavigationComponent } from './components/summary-navigation/summary-navigation.component';
import {
  DxDataGridModule,
  DxCheckBoxModule,
  DxPopupModule,
  DxButtonModule,
  DxTooltipModule,
  DxValidatorModule,
  DxValidationGroupModule,
  DxNumberBoxModule,
  DxDropDownBoxModule,
  DxListModule,
  DxLookupModule,
  DxToolbarModule,
} from 'devextreme-angular';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { SummaryResolverService } from './services/summary-resolver.service';
import { ApplyDiscountComponent } from './components/apply-discount/apply-discount.component';
import { PricedItemsOrderService } from './services/priced-items-order.service';
import { MissingInformationWarningBoxComponent } from './components/priced-items/missing-information-warning-box/missing-information-warning-box.component';
import { GroupingComponent } from './components/priced-items/grouping/grouping.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PriceUpdateInformationBoxComponent } from './components/priced-items/price-update-information-box/price-update-information-box.component';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { UniqueQuoteNameValidatorDirective } from './components/send-quote/unique-quote-name.directive';
import { SendQuoteComponent } from './components/send-quote/send-quote.component';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { SharedContactsUiModule } from '@hcworkspace/shared-platform-mep-contacts-ui';
import { SharedContactsFeatureModule } from '@hcworkspace/shared-platform-mep-contacts-feature';

import { SharedLegacyUiCommonModule } from '@hcworkspace/shared/legacy/ui-common';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SummaryGridComponent } from './components/summary-grid/summary-grid.component';
import { SummaryDiscountMultiplierCellTemplateComponent } from './components/summary-grid/templates/summary-discount-multiplier-cell-template.component';
import { SummaryPricePerUnitCellTemplateComponent } from './components/summary-grid/templates/summary-price-per-unit-cell-template.component';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { SummaryNotificationsComponent } from './components/summary-notifications/summary-notifications.component';
import { NotificationService } from './services/notification.service';
import { MepAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CanDeactivateGuard } from '@hcworkspace/shared/utilities/routing';
import { SummaryNotficationCellTemplateComponent } from './components/summary-grid/templates/summary-notification-cell-template.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SummaryDrawingGroupingTemplateComponent } from './components/summary-grid/templates/summary-drawing-grouping-template.component';
import { SharedContentDistributorPricingStatusModule } from '@hcworkspace/shared/content/distributor/pricing/feature';
import { SummaryWbsGroupingTemplateComponent } from './components/summary-grid/templates/summary-wbs-grouping-template/summary-wbs-grouping-template.component';
import { SharedPlatformProjectsFeatureModule } from '@hcworkspace/shared/platform/projects/feature';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SummarySupplierGroupingTemplateComponent } from './components/summary-grid/templates/summary-supplier-grouping-template.component';
import { SendToProcurementComponent } from './components/send-to-procurement/send-to-procurement.component';
import { featureScopeLoader, scopeName } from './transloco.scope';
import { SummaryBreadcrumbResolver } from './services/summary-breadcrumb.resolver';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

export const summaryRoutes: Route[] = [
  {
    path: '',
    canActivate: [MepAuthenticateGuard],
    canDeactivate: [CanDeactivateGuard],
    component: SummaryComponent,
    data: {
      breadcrumb: {
        label: (breadcrumb, activatedRouteSnapshot) => {
          return activatedRouteSnapshot.data.breadcrumbData;
        },
        showBreadcrumb: true,
      },
      breadcrumbInformation: [{ key: 'summary', path: 'summary' }],
    },
    resolve: {
      SummaryResolverService,
      breadcrumbData: SummaryBreadcrumbResolver,
    },
  },
  {
    path: 'pricing',
    loadChildren: () =>
      import('@hcworkspace/shared/content/distributor/pricing/feature').then(
        (m) => m.SharedContentDistributorPricingFeatureModule
      ),
    data: {
      breadcrumb: {
        label: (breadcrumb, activatedRouteSnapshot) => {
          return activatedRouteSnapshot.data.breadcrumbData;
        },
        routeInterceptor: (routeLink, breadcrumb) => {
          //this function cancels the redirection generated by the xng-breadcrumb library and is necessary when a route has children.
          //We don't need this redirect because the breadcrumbs generated by us also include the routes to which we need to be redirected.
          return null;
        },
      },
      breadcrumbInformation: [
        { key: 'summary', path: 'summary' },
        { key: 'pickSuppliers', path: 'summary/pricing' },
      ],
    },
    resolve: {
      breadcrumbData: SummaryBreadcrumbResolver,
    },
  },
];
@NgModule({
  imports: [
    HcuiSharedLegacyUiModule,
    SharedUserInterfaceMepGridModule,
    FormsModule,
    ReactiveFormsModule,
    SharedLegacyUtilsCommonModule,
    SharedLegacyUiCommonModule,
    CommonModule,
    RouterModule.forChild(summaryRoutes),
    DxDataGridModule,
    DxCheckBoxModule,
    DxPopupModule,
    DxNumberBoxModule,
    DxButtonModule,
    DxValidatorModule,
    DxValidationGroupModule,
    DxDropDownBoxModule,
    DxLookupModule,
    DxTooltipModule,
    DxToolbarModule,
    NgSelectModule,
    DxListModule,
    FeatureToggleModule,
    SharedContactsUiModule,
    SharedContactsFeatureModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    SharedLegacyUiModule,
    SharedContentDistributorPricingStatusModule,
    SharedPlatformProjectsFeatureModule,
    SharedUserInterfaceMepDialogModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  declarations: [
    SummaryComponent,
    SummaryNavigationComponent,
    PricedItemsComponent,
    ApplyDiscountComponent,
    MissingInformationWarningBoxComponent,
    GroupingComponent,
    PriceUpdateInformationBoxComponent,
    SendToProcurementComponent,
    SendQuoteComponent,
    UniqueQuoteNameValidatorDirective,
    SummaryNewComponent,
    SummaryGridComponent,
    SummaryNotificationsComponent,
    SummaryDiscountMultiplierCellTemplateComponent,
    SummaryPricePerUnitCellTemplateComponent,
    SummaryNotficationCellTemplateComponent,
    SummaryDrawingGroupingTemplateComponent,
    SummaryWbsGroupingTemplateComponent,
    SummarySupplierGroupingTemplateComponent,
  ],
  exports: [
    SummaryComponent,
    PricedItemsComponent,
    SummaryNavigationComponent,
    ApplyDiscountComponent,
    SummaryDiscountMultiplierCellTemplateComponent,
    SummaryPricePerUnitCellTemplateComponent,
    SummaryNotficationCellTemplateComponent,
    SummaryDrawingGroupingTemplateComponent,
    SummaryWbsGroupingTemplateComponent,
    SummarySupplierGroupingTemplateComponent,
  ],
  providers: [
    SummaryResolverService,
    PricedItemsOrderService,
    NotificationService,
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeName,
        loader: featureScopeLoader,
      },
      multi: true,
    },
  ],
})
export class HcuiSummaryFeatureModule {}
