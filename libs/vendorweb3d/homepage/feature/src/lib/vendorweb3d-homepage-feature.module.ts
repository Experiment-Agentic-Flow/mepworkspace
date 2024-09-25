import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SharedMepAuthenticateDataAccessModule } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxTooltipModule, DxSelectBoxModule, DxScrollViewModule } from 'devextreme-angular';
import { featureScopeFactory } from './transloco.scope';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HomePageComponent } from './containers/homepage/home-page.component';
import { HomePageHeaderComponent } from './components/home-page-header/home-page-header.component';
import { HomePageFooterComponent } from './components/home-page-footer/home-page-footer.component';
import { ManufacturersListComponent } from './components/home-page-content/manufacturers-overview/manufacturers-list/manufacturers-list.component';
import { ManufacturersItemComponent } from './components/home-page-content/manufacturers-overview/manufacturers-item/manufacturers-item.component';
import { HomeTitleComponent } from './components/home-page-content/common/home-title/home-title.component';
import { HomeReviewLinkComponent } from './components/home-page-content/common/home-review-link/home-review-link.component';
import { CategoriesItemComponent } from './components/home-page-content/categories-overview/categories-item/categories-item.component';
import { CategoriesListComponent } from './components/home-page-content/categories-overview/categories-list/categories-list.component';
import { LatestProductsComponent } from './components/home-page-content/products-overview/latest-products/latest-products.component';
import { HeaderWrapperComponent } from './components/home-page-content/common/header-wrapper/header-wrapper.component';
import { HomePageContentComponent } from './components/home-page-content/home-page-content.component';
import { HomePageBannerComponent } from './components/home-page-banner/home-page-banner.component';
import { Vendorweb3dSharedFeatureModule } from '@hcworkspace/vendorweb3d/shared/feature';

export const homePageRoutes: Route[] = [
  {
    path: '',
    component: HomePageComponent,
  },
];
@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(homePageRoutes),
    SharedMepAuthenticateDataAccessModule,
    SharedLegacyUiModule,
    SharedLegacyUtilsCommonModule,
    DxTooltipModule,
    DxScrollViewModule,
    DxSelectBoxModule,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    TranslocoLocaleModule,
    TranslocoDirective,
    Vendorweb3dSharedFeatureModule,
  ],
  declarations: [
    HomePageHeaderComponent,
    HomePageFooterComponent,
    HomePageContentComponent,
    HomePageComponent,
    ManufacturersListComponent,
    ManufacturersItemComponent,
    HomeTitleComponent,
    HomeReviewLinkComponent,
    CategoriesItemComponent,
    CategoriesListComponent,
    LatestProductsComponent,
    HeaderWrapperComponent,
    HomePageBannerComponent
  ],
  exports: [HomePageHeaderComponent, HomePageFooterComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class Vendorweb3dHomePageFeatureModule {}
