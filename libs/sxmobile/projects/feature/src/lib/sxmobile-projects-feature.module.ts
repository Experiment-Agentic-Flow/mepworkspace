import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import {
  MepAuthenticateGuard,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import {
  DxButtonModule,
  DxCheckBoxModule,
  DxDateBoxModule,
  DxScrollViewModule,
  DxSelectBoxModule,
  DxTooltipModule,
} from 'devextreme-angular';
import { featureScopeFactory } from './transloco.scope';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { ProjectsComponent } from './containers/projects/projects.component';
import { SharedUserInterfaceMepCardModule } from '@hcworkspace/shared/user-interface/mep-card';
import { ProjectItemComponent } from './components/project-item/project-item.component';
import { PurchaseListsComponent } from './components/purchase-lists/purchase-lists.component';
import { ProjectDetailsComponent } from './components/project-details/project-details.component';
import { PurchaseListItemComponent } from './components/purchase-list-item/purchase-list-item.component';
import { ProjectsResolverService } from './services/projects-resolver.service';
import { ProjectListsResolverService } from './services/project-lists-resolver.service';
import { PurchaseListDetailsComponent } from './components/purchase-list-details/purchase-list-details.component';
import { ToggleButtonComponent } from './components/toggle-button/toggle-button.component';
import { CounterButtonComponent } from './components/counter-button/counter-button.component';
import { SwitcherComponent } from './components/switcher/switcher.component';
import { CheckboxDropdownComponent } from './components/checkbox-dropdown/checkbox-dropdown.component';
import { ProductDetailsComponent } from './components/product-details/product-details.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { QuickListComponent } from './containers/quick-list/quick-list.component';
import { QuickListItemComponent } from './components/quick-list-item/quick-list-item.component';
import { ProductsGridComponent } from './components/product-grid/products-grid.component';
import { ProductTileComponent } from './components/product-tile/product-tile.component';
import { QuickListProjectResolverService } from './services/quick-list-project-resolver.service';
import { RequsitionsComponent } from './containers/requsitions/requsitions.component';

export const projectRoutes: Route[] = [
  {
    path: '',
    canActivate: [MepAuthenticateGuard],
    component: ProjectsComponent,
    resolve: { data: ProjectsResolverService },
  },
  {
    path: ':projectId',
    component: PurchaseListsComponent,
    resolve: { data: ProjectListsResolverService },
    data: {
      headerDropdown: true,
      quickList: true,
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
      quickList: true,
    },
  },
  {
    path: ':projectId/purchaselist/:listId/:productId',
    pathMatch: 'full',
    component: ProductDetailsComponent,
    data: {
      headerDropdown: true,
      keepSearchValue: true,
      quickList: true,
    },
  },
  {
    path: ':projectId/quick-list',
    pathMatch: 'full',
    component: QuickListComponent,
    resolve: { data: QuickListProjectResolverService },
    data: {
      headerDropdown: true,
      quickList: true,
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
  ],
  declarations: [
    ProjectsComponent,
    ProjectItemComponent,
    PurchaseListsComponent,
    ProjectDetailsComponent,
    PurchaseListItemComponent,
    PurchaseListDetailsComponent,
    ToggleButtonComponent,
    CounterButtonComponent,
    SwitcherComponent,
    CheckboxDropdownComponent,
    ProductDetailsComponent,
    QuickListComponent,
    QuickListItemComponent,
    ProductsGridComponent,
    ProductTileComponent,
    RequsitionsComponent,
  ],
  exports: [
    ProjectsComponent,
    PurchaseListsComponent,
    ToggleButtonComponent,
    CounterButtonComponent,
    SwitcherComponent,
    CheckboxDropdownComponent,
  ],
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
