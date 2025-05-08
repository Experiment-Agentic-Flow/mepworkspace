import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SharedMepAuthenticateDataAccessModule } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoDirective, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import {
  DxTooltipModule,
  DxSelectBoxModule,
  DxScrollViewModule,
  DxButtonModule,
  DxPopupModule,
} from 'devextreme-angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UploadsComponent } from './containers/uploads/uploads.component';
import { HeaderComponent } from './components/header/header.component';
import { UserSettingsComponent } from './components/user-settings/user-settings.component';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { UploadCsvFileComponent } from './components/upload-csv-file/upload-csv-file.component';
import { EmptyPageComponent } from './components/empty-page/empty-page.component';
import { QuickAddsAssistantUploadsDataAccessModule } from '@hcworkspace/quick-adds-assistant/uploads/data-access';

export const uploadsRoutes: Route[] = [
  {
    path: '',
    component: UploadsComponent,
  },
];
@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(uploadsRoutes),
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
    DxButtonModule,
    DxPopupModule,
    SharedUserInterfaceMepSpinnerModule,
    QuickAddsAssistantUploadsDataAccessModule
  ],
  declarations: [UploadsComponent, HeaderComponent, UserSettingsComponent, UploadCsvFileComponent, EmptyPageComponent],
  exports: [UploadsComponent, HeaderComponent, UserSettingsComponent, UploadCsvFileComponent, EmptyPageComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class QuickAddsAssistantUploadsFeatureModule {}
