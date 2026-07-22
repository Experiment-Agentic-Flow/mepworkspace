import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SharedMepAuthenticateDataAccessModule } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { canActivateWithValidAuthentication } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import {
  DxButtonModule,
  DxCheckBoxModule,
  DxDateBoxModule,
  DxScrollViewModule,
  DxSelectBoxModule,
  DxTextBoxModule,
  DxTooltipModule,
} from 'devextreme-angular';
import { featureScopeFactory } from './transloco.scope';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { ProjectsComponent } from './containers/projects/projects.component';
import { SharedUserInterfaceMepCardModule } from '@hcworkspace/shared/user-interface/mep-card';
import { ProjectItemComponent } from './components/project-item/project-item.component';
import { PurchaseListsComponent } from './components/purchase-lists/purchase-lists.component';
import { PurchaseListItemComponent } from './components/purchase-list-item/purchase-list-item.component';
import { ProjectsResolverService } from './services/projects-resolver.service';
import { ProjectListsResolverService } from './services/project-lists-resolver.service';
import { PurchaseListDetailsComponent } from './components/purchase-list-details/purchase-list-details.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { ProductTileComponent } from './components/product-tile/product-tile.component';
import { SxmobileSharedFeatureModule } from '@hcworkspace/sxmobile/shared/feature';
import { SxmobileSharedDataAccessModule } from '@hcworkspace/sxmobile/shared/data-access';
import { ProjectDetailsPopupContentComponent } from './components/project-popup/project-details-popup-content/project-details-popup-content.component';
import { ProductDetailsPopupContentComponent } from './components/product-popup/product-details-popup-content/product-details-popup-content.component';
import { ProductDetailsPopupFooterComponent } from './components/product-popup/product-details-popup-footer/product-details-popup-footer.component';
import { FiltersPopupContentComponent } from './components/filters-popup/filters-popup-content/filters-popup-content.component';
import { FiltersPopupFooterComponent } from './components/filters-popup/filters-popup-footer/filters-popup-footer.component';
import { QuickSearchPopupComponent } from './components/quick-search-popup/quick-search-popup.component';
import { PurchaseListPopupContentComponent } from './components/purchase-list-popup/purchase-list-popup-content/purchase-list-popup-content.component';
import { SelectPurchaseListPopupContentComponent } from './components/select-purchase-list-popup/select-purchase-list-popup-content/select-purchase-list-popup-content.component';
import { IndustrySwitcherPopupContentComponent } from './components/industry-switcher-popup/industry-switcher-popup-content/industry-switcher-popup-content.component';
import { IndustrySwitcherPopupFooterComponent } from './components/industry-switcher-popup/industry-switcher-popup-footer/industry-switcher-popup-footer.component';

export const projectRoutes: Route[] = [
  {
    path: '',
    canActivate: [canActivateWithValidAuthentication],
    component: ProjectsComponent,
    resolve: { data: ProjectsResolverService },
  },
  {
    path: ':projectId',
    component: PurchaseListsComponent,
    resolve: { data: ProjectListsResolverService },
    data: {
      headerDropdown: true,
      navigationBar: true,
    },
  },
  {
    path: ':projectId/purchaselist/:listId',
    pathMatch: 'full',
    component: PurchaseListDetailsComponent,
    data: {
      headerDropdown: true,
      search: true,
      keepSearchValue: true,
      navigationBar: true,
    },
  },
];

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    RouterModule.forChild(projectRoutes),
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    SharedMepAuthenticateDataAccessModule,
    SharedLegacyUiModule,
    SharedLegacyUtilsCommonModule,
    DxTooltipModule,
    DxScrollViewModule,
    DxSelectBoxModule,
    FormsModule,
    ReactiveFormsModule,
    SharedUserInterfaceMepSpinnerModule,
    TranslocoDirective,
    SharedUserInterfaceMepCardModule,
    DxButtonModule,
    DxCheckBoxModule,
    NgSelectModule,
    DxDateBoxModule,
    SxmobileSharedFeatureModule,
    SxmobileSharedDataAccessModule,
    DxTextBoxModule,
  ],
  declarations: [
    ProjectsComponent,
    ProjectItemComponent,
    PurchaseListsComponent,
    PurchaseListItemComponent,
    PurchaseListDetailsComponent,
    ProductTileComponent,
    ProjectDetailsPopupContentComponent,
    ProductDetailsPopupContentComponent,
    ProductDetailsPopupFooterComponent,
    QuickSearchPopupComponent,
    FiltersPopupContentComponent,
    FiltersPopupFooterComponent,
    PurchaseListPopupContentComponent,
    SelectPurchaseListPopupContentComponent,
    IndustrySwitcherPopupContentComponent,
    IndustrySwitcherPopupFooterComponent,
  ],
  exports: [ProjectsComponent, PurchaseListsComponent, QuickSearchPopupComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SxmobileProjectsFeatureModule {}
