import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SharedMepAuthenticateDataAccessModule } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxTooltipModule, DxSelectBoxModule, DxScrollViewModule, DxTreeViewModule } from 'devextreme-angular';
import { featureScopeFactory } from './transloco.scope';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SearchComponent } from './containers/search/search.component';
import { TreeViewComponent } from './components/tree-view/tree-view.component';
import { FiltersComponent } from './components/filters/filters.component';
import { TreeSwitcherComponent } from './components/tree-switcher/tree-switcher.component';
import { GeneralPageHeaderComponent } from './components/general-page-header.component';

export const searchRoutes: Route[] = [
  {
    path: '',
    component: SearchComponent,
  },
];
@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(searchRoutes),
    SharedMepAuthenticateDataAccessModule,
    SharedLegacyUiModule,
    SharedLegacyUtilsCommonModule,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    DxTooltipModule,
    DxScrollViewModule,
    DxSelectBoxModule,
    DxTreeViewModule,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    TranslocoLocaleModule,
    TranslocoDirective,
  ],
  declarations: [SearchComponent, TreeViewComponent, FiltersComponent, TreeSwitcherComponent, GeneralPageHeaderComponent],
  exports: [],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class Vendorweb3dSearchFeatureModule {}
