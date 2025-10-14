import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SharedMepAuthenticateDataAccessModule } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoDirective, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import {
  DxButtonModule,
  DxDataGridModule,
} from 'devextreme-angular';
import { HomePageComponent } from './containers/home-page/home-page.component';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { QuickAddsAssistantUploadsDataAccessModule } from '@hcworkspace/quick-adds-assistant/uploads/data-access';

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
    TranslocoModule,
    TranslocoLocaleModule,
    TranslocoDirective,
    DxButtonModule,
    SharedUserInterfaceMepSpinnerModule,
    QuickAddsAssistantUploadsDataAccessModule,
    DxDataGridModule
  ],
  declarations: [
    HomePageComponent
  ],
  exports: [
    HomePageComponent
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class MaterialsGptHomePageFeatureModule {}
