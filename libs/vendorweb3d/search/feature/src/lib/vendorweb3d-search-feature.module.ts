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
} from 'devextreme-angular';
import { featureScopeFactory } from './transloco.scope';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SearchComponent } from './containers/search/search.component';
import { TreeViewComponent } from './components/tree-view/tree-view.component';
import { FiltersComponent } from './components/filters/filters.component';
import { ToolbarComponent } from './components/toolbar/toolbar.component';
import { GeneralPageHeaderComponent } from './components/general-page-header/general-page-header.component';
import { ProductsGridComponent } from './components/product-grid/products-grid.component';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { Vendorweb3dHomePageFeatureModule } from '@hcworkspace/vendorweb3d/homepage/feature';
import { Vendorweb3dSharedFeatureModule } from '@hcworkspace/vendorweb3d/shared/feature';
import { NoResultsComponent } from './components/no-results/no-results.component';
import { FilterItemComponent } from './components/filters/filter-item/filter-item.component';
import { ManufacturerTileComponent } from './components/manufacturer-tile/manufacturer-tile.component';
import { ManufacturerGridComponent } from './components/manufacturer-grid/manufacturer-grid.component';
import { ManufacturersComponent } from './components/manufacturer/manufacturers.component';
import { FiltersResolverService } from './services/filters-resolver.service';

export const searchRoutes: Route[] = [
  {
    path: '',
    component: SearchComponent,
    resolve: { data: FiltersResolverService },
  },
  {
    path: 'manufacturers',
    pathMatch: 'full',
    component: ManufacturersComponent,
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
  ],
  declarations: [
    SearchComponent,
    TreeViewComponent,
    FiltersComponent,
    ToolbarComponent,
    GeneralPageHeaderComponent,
    ProductsGridComponent,
    NoResultsComponent,
    FilterItemComponent,
    ManufacturerTileComponent,
    ManufacturerGridComponent,
    ManufacturersComponent,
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
