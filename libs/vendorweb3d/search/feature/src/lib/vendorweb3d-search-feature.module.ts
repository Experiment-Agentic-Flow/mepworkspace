import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SharedMepAuthenticateDataAccessModule } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import {
  DxTooltipModule,
  DxSelectBoxModule,
  DxScrollViewModule,
  DxTreeViewModule,
  DxPopupModule,
  DxButtonModule,
  DxCheckBoxModule,
  DxTextBoxModule,
  DxSwitchModule,
  DxDropDownBoxModule,
  DxLoadIndicatorModule,
} from 'devextreme-angular';
import { featureScopeFactory } from './transloco.scope';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SearchComponent } from './containers/search/search.component';
import { TreeViewComponent } from './components/tree-view/tree-view.component';
import { FiltersComponent } from './components/filters/filters.component';
import { ProductsViewComponent } from './components/products-view/products-view.component';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { Vendorweb3dHomePageFeatureModule } from '@hcworkspace/vendorweb3d/homepage/feature';
import { Vendorweb3dSharedFeatureModule } from '@hcworkspace/vendorweb3d/shared/feature';
import { Vendorweb3dSharedDataAccessModule } from '@hcworkspace/vendorweb3d/shared/data-access';
import { NoResultsComponent } from './components/no-results/no-results.component';
import { FilterItemComponent } from './components/filters/filter-item/filter-item.component';
import { ToolbarComponent } from './components/toolbar/toolbar.component';
import { ProductListItemComponent } from './components/products-list/product-list-item.component';
import { MultiDownloadToolbarComponent } from './components/multi-download/multi-download-toolbar/multi-download-toolbar.component';
import { MultiSelectCheckboxComponent } from './components/multi-download/multi-select-checkbox/multi-select-checkbox.component';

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
    DxTooltipModule,
    DxScrollViewModule,
    DxSelectBoxModule,
    DxTreeViewModule,
    DxPopupModule,
    DxButtonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    TranslocoLocaleModule,
    TranslocoDirective,
    SharedUserInterfaceMepSpinnerModule,
    Vendorweb3dHomePageFeatureModule,
    Vendorweb3dSharedFeatureModule,
    Vendorweb3dSharedDataAccessModule,
    DxTextBoxModule,
    DxSwitchModule,
    DxCheckBoxModule,
    DxDropDownBoxModule,
    DxLoadIndicatorModule
  ],
  declarations: [
    SearchComponent,
    TreeViewComponent,
    FiltersComponent,
    ProductsViewComponent,
    NoResultsComponent,
    FilterItemComponent,
    ToolbarComponent,
    ProductListItemComponent,
    MultiDownloadToolbarComponent,
    MultiSelectCheckboxComponent
  ],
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
