import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PriceRequestListGridComponent } from './components/price-request-list-grid/price-request-list-grid.component';
import { Route, RouterModule } from '@angular/router';
import { featureScopeFactory } from './transloco.scope';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { DistributorPriceAltCellTemplateComponent } from './components/price-request-list-grid/templates/distributor-price-alt-cell-template.component';
import { DistributorPriceItemCellTemplateComponent } from './components/price-request-list-grid/templates/distributor-price-item-cell-template.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import {
  DxButtonModule,
  DxDataGridModule,
  DxPopupModule,
  DxTooltipModule,
  DxTreeListModule,
  DxSelectBoxModule,
  DxProgressBarModule,
} from 'devextreme-angular';
import { SharedUserInterfaceMepChipsModule } from '@hcworkspace/shared/user-interface/mep-chips';
import { PriceRequestDetailsListGridComponent } from './components/price-request-details-list-grid/price-request-details-list-grid.component';
import { ResponseActionsCellTemplateComponent } from './components/price-request-details-list-grid/templates/response-actions-cell-template.component';
import { ResponseStatusCellTemplateComponent } from './components/price-request-details-list-grid/templates/response-status-cell-template.component';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { CrossReferenceListGridComponent } from './components/cross-reference-list-grid/cross-reference-list-grid.component';
import { AltCellTemplateComponent } from './components/price-request-details-list-grid/templates/alt-cell-template.component';
import { AlternateListGridComponent } from './components/alternate-list-grid/alternate-list-grid.component';
import { AddAlternateItemComponent } from './components/add-alternate-item/add-alternate-item.component';
import { DxDropDownButtonModule } from 'devextreme-angular';
import { MatchStatusCellTemplateComponent } from './components/price-request-details-list-grid/templates/match-status-cell-template.component';
import { RequestManufacturerCellTemplateComponent } from './components/price-request-details-list-grid/templates/request-manufacturer-cell-template.component';
import { ResponseManufacturerCellTemplateComponent } from './components/price-request-details-list-grid/templates/response-manufacturer-cell-template.component';
import { ImportCrossReferenceComponent } from './components/import-cross-reference/import-cross-reference.component';
import { ImportButtonComponent } from './components/import-button/import-button.component';
import { ExportButtonComponent } from './components/export-button/export-button.component';
import { SxuiUtilsCommonModule } from 'libs/sxui/utils-common/src';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { AltItemsCustomCellTemplateComponent } from './search-config/templates/alt-items-custom-cell-template.component';
import { SharedUserInterfaceMepSpinnerModule } from "@hcworkspace/shared/user-interface/mep-spinner";
import { PriceRequestDetailsListResolverService } from "./services/price-request-details-list-resolver.service";
import {
  SharedUserInterfaceMepAppliedResultFilterModule
} from "@hcworkspace/shared/user-interface/mep-applied-result-filter";

export const JobAnalysisFeatureRoute: Route[] = [
  {
    path: '',
    component: PriceRequestListGridComponent,
  },
  {
    path: 'priceRequestDetails',
    component: PriceRequestDetailsListGridComponent,
    resolve: { data: PriceRequestDetailsListResolverService },
  },
  {
    path: 'priceRequestDetails/alternateItemManagement',
    component: CrossReferenceListGridComponent,
  },
  {
    path: 'priceRequestDetails/addAlternateItem',
    component: AddAlternateItemComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(JobAnalysisFeatureRoute),
    TranslocoModule,
    TranslocoLocaleModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepAppliedResultFilterModule,
    DxButtonModule,
    SharedUserInterfaceMepChipsModule,
    DxDataGridModule,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    DxPopupModule,
    DxTooltipModule,
    DxTreeListModule,
    DxDropDownButtonModule,
    DxSelectBoxModule,
    DxProgressBarModule,
    SxuiUtilsCommonModule,
    SharedContentUnifiedSearchFeatureModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  declarations: [
    PriceRequestListGridComponent,
    DistributorPriceItemCellTemplateComponent,
    DistributorPriceAltCellTemplateComponent,
    PriceRequestDetailsListGridComponent,
    ResponseActionsCellTemplateComponent,
    ResponseStatusCellTemplateComponent,
    MatchStatusCellTemplateComponent,
    RequestManufacturerCellTemplateComponent,
    ResponseManufacturerCellTemplateComponent,
    CrossReferenceListGridComponent,
    AltCellTemplateComponent,
    AlternateListGridComponent,
    AddAlternateItemComponent,
    ImportCrossReferenceComponent,
    ImportButtonComponent,
    ExportButtonComponent,
    AltItemsCustomCellTemplateComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SxuiJobAnalysisFeatureModule {}
