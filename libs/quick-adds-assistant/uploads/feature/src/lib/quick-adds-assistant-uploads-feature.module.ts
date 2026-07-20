import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SharedMepAuthenticateDataAccessModule } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoDirective, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import {
  DxTooltipModule,
  DxSelectBoxModule,
  DxScrollViewModule,
  DxButtonModule,
  DxPopupModule,
  DxDataGridModule,
  DxTabsModule,
  DxContextMenuModule,
} from 'devextreme-angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UploadsComponent } from './containers/uploads/uploads.component';
import { HeaderComponent } from './components/header/header.component';
import { UserSettingsComponent } from './components/user-settings/user-settings.component';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { UploadCsvFileComponent } from './components/upload-csv-file/upload-csv-file.component';
import { EmptyPageComponent } from './components/empty-page/empty-page.component';
import { QuickAddsAssistantUploadsDataAccessModule } from '@hcworkspace/quick-adds-assistant/uploads/data-access';
import { UploadsGridComponent } from './components/uploads-grid/uploads-grid.component';
import { UploadStatusIconPipe } from './pipes/upload-status-icon.pipe';
import { UploadStatusClassPipe } from './pipes/upload-status-class.pipe';
import { UploadStatusPipe } from './pipes/upload-status.pipe';
import { UploadStatusTooltipPipe } from './pipes/upload-status-tooltip.pipe';
import { RefreshUploadsComponent } from './components/refresh-uploads/refresh-uploads.component';
import { ToastComponent } from './components/toast/toast.component';
import { ConfirmationPopupComponent } from './components/confirmation-popup/confirmation-popup.component';
import { GenerateAnalyticsComponent } from './components/generate-analytics/generate-analytics.component';
import { ReportsGridComponent } from './components/reports-grid/reports-grid.component';
import { ResultFileNamesPipe } from './pipes/result-file-names.pipe';
import { ResultFileNamesTooltipPipe } from './pipes/result-file-names-tooltip.pipe';
import { ReportDownloadOptionsPopupComponent } from './components/report-download-popup/report-download-options-popup.component';
import { ModelDataSetPopupComponent } from './components/model-data-set-popup/model-data-set-popup.component';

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
    QuickAddsAssistantUploadsDataAccessModule,
    DxDataGridModule,
    UploadStatusIconPipe,
    UploadStatusClassPipe,
    UploadStatusPipe,
    UploadStatusTooltipPipe,
    DxTabsModule,
    ResultFileNamesPipe,
    ResultFileNamesTooltipPipe,
    DxContextMenuModule,
  ],
  declarations: [
    UploadsComponent,
    HeaderComponent,
    UserSettingsComponent,
    UploadCsvFileComponent,
    EmptyPageComponent,
    UploadsGridComponent,
    RefreshUploadsComponent,
    ToastComponent,
    ConfirmationPopupComponent,
    GenerateAnalyticsComponent,
    ReportsGridComponent,
    ReportDownloadOptionsPopupComponent,
    ModelDataSetPopupComponent,
  ],
  exports: [
    UploadsComponent,
    HeaderComponent,
    UserSettingsComponent,
    UploadCsvFileComponent,
    EmptyPageComponent,
    UploadsGridComponent,
    RefreshUploadsComponent,
    ToastComponent,
    ConfirmationPopupComponent,
    GenerateAnalyticsComponent,
    ReportsGridComponent,
    ReportDownloadOptionsPopupComponent,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class QuickAddsAssistantUploadsFeatureModule {}
