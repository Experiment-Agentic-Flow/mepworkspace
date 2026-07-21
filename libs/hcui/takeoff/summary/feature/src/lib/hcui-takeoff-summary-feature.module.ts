import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { SummaryComponent } from './containers/summary.component';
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
  DxFileUploaderModule,
} from 'devextreme-angular';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { SendQuoteComponent } from './components/send-quote/send-quote.component';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { SharedContactsUiModule } from '@hcworkspace/shared-platform-mep-contacts-ui';
import { SharedContactsFeatureModule } from '@hcworkspace/shared-platform-mep-contacts-feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { UniqueQuoteNameValidatorDirective } from './components/send-quote/unique-quote-name.directive';
import { SummaryGridComponent } from './components/summary-grid/summary-grid.component';
import { SummaryPricePerUnitCellTemplateComponent } from './components/summary-grid/templates/summary-price-per-unit-cell-template.component';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { SummaryNotificationsComponent } from './components/summary-notifications/summary-notifications.component';
import { NotificationService } from './services/notification.service';
import { canActivateWithValidAuthentication } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { canDeactivate } from '@hcworkspace/shared/utilities/routing';
import { SummaryNotficationCellTemplateComponent } from './components/summary-grid/templates/summary-notification-cell-template.component';
import {
  SharedUserInterfaceMepGridModule,
  SharedUserInterfaceMepGridNotificationsModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { SummaryDrawingGroupingTemplateComponent } from './components/summary-grid/templates/summary-drawing-grouping-template.component';
import { SharedContentDistributorPricingStatusModule } from '@hcworkspace/shared/content/distributor/pricing/feature';
import { SummaryWbsGroupingTemplateComponent } from './components/summary-grid/templates/summary-wbs-grouping-template/summary-wbs-grouping-template.component';
import { SharedPlatformProjectsFeatureModule } from '@hcworkspace/shared/platform/projects/feature';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SummarySupplierGroupingTemplateComponent } from './components/summary-grid/templates/summary-supplier-grouping-template.component';
import { SendToProcurementComponent } from './components/send-to-procurement/send-to-procurement.component';
import { featureScopeFactory } from './transloco.scope';
import { SummaryBreadcrumbResolver } from './services/summary-breadcrumb.resolver';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SummaryDescriptionCellTemplateComponent } from './components/summary-grid/templates/summary-description-template/summary-description-template.component';
import { SharedUserInterfaceMepAlternateDialogModule } from '@hcworkspace/shared/user-interface/mep-alternate-dialog';
import { SharedUserInterfaceMepItemInfoModule } from '@hcworkspace/shared/user-interface/mep-item-info';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { HcuiTakeoffSummaryDataAccessModule } from '@hcworkspace/hcui/takeoff/summary/data-access';
import { SharedUserInterfaceMepProgressDialogModule } from '@hcworkspace/shared/user-interface/mep-progress-dialog';
import { SharedUserInterfaceMepNotificationCardModule } from '@hcworkspace/shared/user-interface/mep-notification-card';
import { SummaryItemTypeGroupingTemplateComponent } from './components/summary-grid/templates/summary-item-type-grouping-template.component';
import { UpdatePricesComponent } from './components/update-prices/update-prices.component';

export const summaryRoutes: Route[] = [
  {
    path: '',
    canActivate: [canActivateWithValidAuthentication],
    canDeactivate: [canDeactivate],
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
    HcuiTakeoffSummaryDataAccessModule,
    HcuiSharedLegacyUiModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepGridNotificationsModule,
    FormsModule,
    ReactiveFormsModule,
    SharedLegacyUtilsCommonModule,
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
    TranslocoLocaleModule,
    SharedLegacyUiModule,
    SharedContentDistributorPricingStatusModule,
    SharedPlatformProjectsFeatureModule,
    SharedUserInterfaceMepDialogModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedUserInterfaceMepAlternateDialogModule,
    SharedUserInterfaceMepItemInfoModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepProgressDialogModule,
    SharedUserInterfaceMepNotificationCardModule,
    DxFileUploaderModule,
    UpdatePricesComponent,
  ],
  declarations: [
    SummaryComponent,
    SendToProcurementComponent,
    SendQuoteComponent,
    UniqueQuoteNameValidatorDirective,
    SummaryGridComponent,
    SummaryNotificationsComponent,
    SummaryPricePerUnitCellTemplateComponent,
    SummaryNotficationCellTemplateComponent,
    SummaryDrawingGroupingTemplateComponent,
    SummaryWbsGroupingTemplateComponent,
    SummarySupplierGroupingTemplateComponent,
    SummaryDescriptionCellTemplateComponent,
    SummaryItemTypeGroupingTemplateComponent,
  ],
  exports: [
    SummaryComponent,
    SummaryPricePerUnitCellTemplateComponent,
    SummaryNotficationCellTemplateComponent,
    SummaryDrawingGroupingTemplateComponent,
    SummaryWbsGroupingTemplateComponent,
    SummarySupplierGroupingTemplateComponent,
  ],
  providers: [
    NotificationService,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class HcuiTakeoffSummaryFeatureModule {}
