import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SharedMepAuthenticateDataAccessModule } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxTooltipModule, DxSelectBoxModule, DxScrollViewModule } from 'devextreme-angular';
import { featureScopeFactory } from './transloco.scope';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SearchComponent } from './containers/search/search.component';
import { GeneralPageHeaderComponent } from './components/general-page-header.component';
import { ProductsGridComponent } from './components/product-grid/products-grid.component';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { Vendorweb3dHomePageFeatureModule } from '@hcworkspace/vendorweb3d/homepage/feature';
import { Vendorweb3dSharedFeatureModule } from '@hcworkspace/vendorweb3d/shared/feature';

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
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    TranslocoLocaleModule,
    TranslocoDirective,
    SharedUserInterfaceMepSpinnerModule,
    Vendorweb3dHomePageFeatureModule,
    Vendorweb3dSharedFeatureModule,
  ],
  declarations: [SearchComponent, GeneralPageHeaderComponent, ProductsGridComponent],
  exports: [],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class Vendorweb3dSearchFeatureModule {}
