import { BomDetailsResolverService } from './services/bom-details-resolver.service';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SharedContentDistributorPricingStatusModule } from '@hcworkspace/shared/content/distributor/pricing/feature';
import {
  MepAuthenticateGuard,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedPlatformProjectsFeatureModule } from '@hcworkspace/shared/platform/projects/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import {
  DxTooltipModule,
  DxSelectBoxModule,
  DxFileUploaderModule,
  DxScrollViewModule,
  DxPopupModule,
  DxDateBoxModule
} from 'devextreme-angular';

import { BomItemGridComponent } from './components/bom-item-grid/bom-item-grid.component';
import { BomComponentIdGroupingTemplateComponent } from './components/bom-item-grid/templates/bom-componentid-grouping/bom-componentid-grouping-template.component';
import { BomListGridComponent } from './components/bom-list-grid/bom-list-grid.component';
import { ManageProcurementProjectComponent } from './components/manage-procurement-project/manage-procurement-project.component';
import { ProjectDetailsComponent } from './components/project-details/project-details.component';
import { ProjectDistributorsGridComponent } from './components/project-distributors-grid/project-distributors-grid.component';
import { BomListComponent } from './containers/bom-list/bom-list.component';
import { BomComponent } from './containers/bom/bom.component';
import { LandingPageComponent } from './containers/projects/landing-page/landing-page.component';
import { ProjectsComponent } from './containers/projects/list/projects.component';
import { BomsResolverService } from './services/boms-resolver.service';
import { ProjectDetailsResolverService } from './services/project-details-resolver.service';
import { ProjectsResolverService } from './services/projects-resolver.service';
import { featureScopeFactory } from './transloco.scope';
import { SharedContactsUiModule } from '@hcworkspace/shared-platform-mep-contacts-ui';
import { SupplierPriceCellTemplateComponent } from './components/bom-item-grid/templates/supplier-price-cell-template.component';
import { QuoteAndOrderNotificationCellTemplateComponent } from './components/bom-item-grid/templates/quote-and-order-notification-cell-template.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BomOrderCalculationService } from './services/bom-order-calculation.service';
import { BomSupplierGroupingTemplateComponent } from './components/bom-item-grid/templates/bom-supplier-grouping-template.component';
import { CreateBomComponent } from './components/create-bom/create-bom.component';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { EditBomLineDialogComponent } from './components/edit-bom-line-dialog/edit-bom-line-dialog.component';
import { ItemDescriptionCellTemplateComponent } from './components/bom-item-grid/templates/item-description-cell-template.component';
import { SharedUserInterfaceMepAlternateDialogModule } from '@hcworkspace/shared/user-interface/mep-alternate-dialog';
import { SxuiOrdersFeatureModule } from '@hcworkspace/sxui/orders/feature';
import { MyBomsComponent } from "./containers/my-boms/my-boms.component";
import { BomsAllResolverService } from "./services/boms-all-resolver.service";
import { BomCellTemplateComponent } from "./components/bom-list-grid/templates/bom-cell-template.component";
import {
  ProjectNameCellTemplateComponent
} from "./components/bom-list-grid/templates/project-name-cell-template.component";
import { AssignProjectPopupComponent } from "./components/assign-project-dialog/assign-project-popup.component";
import { ShowMoreComponent } from "./components/project-details/show-more/show-more.component";
import {
  ProjectDetailsAddressesComponent
} from "./components/project-details/project-details-addresses/project-details-addresses.component";
import {
  EditProjectAddressPopupComponent
} from "./components/project-details/project-details-addresses/edit-project-address-popup/edit-project-address-popup.component";
import {SharedMepCivicAddressModule} from "@hcworkspace/shared/user-interface/mep-civic-address";
import { MatMenuModule } from '@angular/material/menu';
import { AllBomsGridComponent } from './components/all-boms-grid/all-boms-grid.component';
import { CopyItemsDialogComponent } from './components/copy-items-dialog/copy-items-dialog.component';
import { AddNewBomComponent } from './components/add-new-bom/add-new-bom.component';
import { CombineBomsDialogComponent } from './components/combine-boms-dialog/combine-boms-dialog';

export const projectRoutes: Route[] = [
  {
    path: '',
    canActivate: [MepAuthenticateGuard],
    component: ProjectsComponent,
    resolve: { data: ProjectsResolverService },
  },
  {
    path: 'bomlist',
    pathMatch: 'full',
    component: BomListComponent,
    data: {
      menuType: 'Home',
      menuItemIds: ['menuProjects'],
    },
    resolve: { data: BomsResolverService }
  },
  {
    path: 'myboms',
    pathMatch: 'full',
    component: MyBomsComponent,
    data: {
      menuType: 'Home',
      menuItemIds: ['menuMyBoms'],
    },
    resolve: { data: BomsAllResolverService },
  },
  {
    path: 'bom/:bomId',
    pathMatch: 'full',
    component: BomComponent,
    data: {
      menuType: 'Home',
      menuItemIds: ['menuProjects'],
    },
    resolve: { data: BomDetailsResolverService },
  },
  {
    path: ':projectId',
    pathMatch: 'full',
    component: LandingPageComponent,
    data: {
      menuType: 'Home',
      menuItemIds: ['menuProjects'],
    },
    resolve: { data: ProjectDetailsResolverService },
  },
];
@NgModule({
  imports: [
    CommonModule,
    SharedPlatformProjectsFeatureModule,
    TranslocoModule,
    TranslocoLocaleModule,
    RouterModule.forChild(projectRoutes),
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepDialogModule,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    SharedMepAuthenticateDataAccessModule,
    SharedLegacyUiModule,
    SharedLegacyUtilsCommonModule,
    DxTooltipModule,
    DxScrollViewModule,
    DxSelectBoxModule,
    DxPopupModule,
    DxFileUploaderModule,
    SharedContactsUiModule,
    SharedContentDistributorPricingStatusModule,
    FormsModule,
    ReactiveFormsModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedUserInterfaceMepAlternateDialogModule,
    SxuiOrdersFeatureModule,
    DxDateBoxModule,
    SharedMepCivicAddressModule,
    MatMenuModule
  ],
  declarations: [
    ProjectsComponent,
    ProjectDetailsComponent,
    ShowMoreComponent,
    ProjectDetailsAddressesComponent,
    EditProjectAddressPopupComponent,
    LandingPageComponent,
    ProjectDistributorsGridComponent,
    BomListGridComponent,
    BomListComponent,
    MyBomsComponent,
    BomComponent,
    BomItemGridComponent,
    AllBomsGridComponent,
    AddNewBomComponent,
    AssignProjectPopupComponent,
    ManageProcurementProjectComponent,
    BomComponentIdGroupingTemplateComponent,
    SupplierPriceCellTemplateComponent,
    QuoteAndOrderNotificationCellTemplateComponent,
    BomSupplierGroupingTemplateComponent,
    CreateBomComponent,
    EditBomLineDialogComponent,
    CopyItemsDialogComponent,
    CombineBomsDialogComponent,
    ItemDescriptionCellTemplateComponent,
    BomCellTemplateComponent,
    ProjectNameCellTemplateComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
    BomOrderCalculationService,
  ],
})
export class SxuiProcurementProjectsFeatureModule {}
