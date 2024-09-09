import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import {
  MepAuthenticateGuard,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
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

export const homePageRoutes: Route[] = [
  {
    path: '',
    canActivate: [MepAuthenticateGuard],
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
  ],
  declarations: [
    HomePageHeaderComponent,
    HomePageFooterComponent
  ],
  exports: [
    HomePageHeaderComponent,
    HomePageFooterComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class Vendorweb3dHomePageFeatureModule {}
