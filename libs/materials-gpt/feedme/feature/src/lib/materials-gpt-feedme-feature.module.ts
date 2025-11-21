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
  DxDropDownButtonModule,
} from 'devextreme-angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FeedmeComponent } from './containers/feedme/feedme.component';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { UploadDocumentsComponent } from './components/upload-documents/upload-documents.component';
import { EmptyPageComponent } from './components/empty-page/empty-page.component';
import { MaterialsGptFeedmeDataAccessModule } from '@hcworkspace/materials-gpt/feedme/data-access';
import { UploadsGridComponent } from './components/uploads-grid/uploads-grid.component';
import { UploadStatusIconPipe } from './pipes/upload-status-icon.pipe';
import { UploadStatusClassPipe } from './pipes/upload-status-class.pipe';
import { UploadStatusTooltipPipe } from './pipes/upload-status-tooltip.pipe';
import { RefreshUploadsComponent } from './components/refresh-uploads/refresh-uploads.component';
import { ToastComponent } from './components/toast/toast.component';
import { ConfirmationPopupComponent } from './components/confirmation-popup/confirmation-popup.component';
import { DocumentTypeIconPipe } from './pipes/document-type-icon.pipe';
import { MaterialsGptSharedFeatureModule } from '@hcworkspace/materials-gpt/shared/feature';
import { SupplierNamePopupComponent } from './components/supplier-name-popup/supplier-name-popup.component';

export const feedmeRoutes: Route[] = [
  {
    path: '',
    component:  FeedmeComponent,
  },
];
@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(feedmeRoutes),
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
    MaterialsGptFeedmeDataAccessModule,
    DxDataGridModule,
    UploadStatusIconPipe,
    UploadStatusClassPipe,
    UploadStatusTooltipPipe,
    DocumentTypeIconPipe,
    DxDropDownButtonModule,
    MaterialsGptSharedFeatureModule
  ],
  declarations: [
    FeedmeComponent,
    UploadDocumentsComponent,
    EmptyPageComponent,
    UploadsGridComponent,
    RefreshUploadsComponent,
    ToastComponent,
    ConfirmationPopupComponent,
    SupplierNamePopupComponent
  ],
  exports: [
    FeedmeComponent,
    UploadDocumentsComponent,
    EmptyPageComponent,
    UploadsGridComponent,
    RefreshUploadsComponent,
    ToastComponent,
    ConfirmationPopupComponent,
    SupplierNamePopupComponent
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class MaterialsGptFeedmeFeatureModule {}
