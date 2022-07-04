import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FlexLayoutModule } from '@angular/flex-layout';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { SharedContentDistributorPricingStatusModule } from '@hcworkspace/shared/content/distributor/pricing/feature';
import { MepAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';
import { SharedProjectsFeatureModule } from '@hcworkspace/shared/projects/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import {
  DxCheckBoxModule,
  DxDateBoxModule,
  DxTemplateModule,
  DxToolbarModule,
  DxTooltipModule,
} from 'devextreme-angular';

import { BomItemGridComponent } from './components/bom-item-grid/bom-item-grid.component';
import { BomComponentIdGroupingTemplateComponent } from './components/bom-item-grid/templates/bom-componentid-grouping-template.component';
import { BomListGridComponent } from './components/bom-list-grid/bom-list-grid.component';
import { CardComponent } from './components/card/card.component';
import { ManageProcurementProjectAddressComponent } from './components/manage-procurement-project-address/manage-procurement-project-address.component';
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
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { OrdersComponent } from './containers/orders/orders.component';
import { OrderDetailsComponent } from './components/order-details/order-details.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { SharedContactsUiModule } from '@hcworkspace/shared/contacts/ui';
import { SupplierPriceCellTemplateComponent } from './components/bom-item-grid/templates/supplier-price-cell-template.component';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { OrderItemsComponent } from './components/order-items/order-items.component';
import { OrderItemsCellTemplateComponent } from './components/order-items/templates/order-items-cell-template.component';
import { SharedUserInterfaceMepToastUtilModule } from '@hcworkspace/shared-user-interface-mep-toast-util';
import { OrderSelectionComponent } from './components/order-selection/order-selection.component';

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
    resolve: { data: BomsResolverService },
  },
  {
    path: 'bom',
    pathMatch: 'full',
    component: BomComponent,
    data: {
      menuType: 'Home',
      menuItemIds: ['menuProjects'],
    },
  },
  {
    path: 'orders',
    pathMatch: 'full',
    component: OrdersComponent,
    data: {
      menuType: 'Home',
      menuItemIds: ['menuProjects'],
    },
  },
  {
    path: ':projectId',
    pathMatch: 'full',
    component: LandingPageComponent,
    resolve: { data: ProjectDetailsResolverService },
  },
];
@NgModule({
  imports: [
    CommonModule,
    SharedProjectsFeatureModule,
    TranslocoModule,
    FlexLayoutModule,
    TranslocoLocaleModule.init(),
    RouterModule.forChild(projectRoutes),
    SharedUserInterfaceMepGridModule,
    SharedLegacyUiModule,
    FormsModule,
    ReactiveFormsModule,
    SharedLegacyUtilsCommonModule,
    DxTooltipModule,
    NgSelectModule,
    DxCheckBoxModule,
    DxDateBoxModule,
    SharedContactsUiModule,
    SharedContentDistributorPricingStatusModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepToastUtilModule,
    SharedUserInterfaceMepToolbarModule,
  ],
  declarations: [
    ProjectsComponent,
    ProjectDetailsComponent,
    LandingPageComponent,
    ProjectDistributorsGridComponent,
    CardComponent,
    BomListGridComponent,
    BomListComponent,
    BomComponent,
    BomItemGridComponent,
    ManageProcurementProjectComponent,
    ManageProcurementProjectAddressComponent,
    BomComponentIdGroupingTemplateComponent,
    SupplierPriceCellTemplateComponent,
    OrdersComponent,
    OrderItemsComponent,
    OrderDetailsComponent,
    OrderItemsCellTemplateComponent,
    OrderSelectionComponent,
  ],
  exports: [],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class SxuiProcurementProjectsFeatureModule {}
