import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { Route, RouterModule } from '@angular/router';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule } from '@ngneat/transloco';
import { DxLoadIndicatorModule, DxTemplateModule, DxPopupModule, DxScrollViewModule, 
  DxFileUploaderModule, DxListModule, DxSelectBoxModule, DxButtonModule, DxTextBoxModule, DxTooltipModule, DxDataGridModule } from 'devextreme-angular';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { UniqueDrawingNameValidatorDirective } from './components/drawing-list-item/unique-drawing-name.directive';
import { ManageDrawingsComponent } from './components/manage-drawings/manage-drawings.component';
import { DrawingComponent } from './containers/drawing/drawing.component';
import { DrawingSelectComponent } from './components/drawing-select/drawing-select.component';
import { DrawingScaleComponent } from './components/drawing-scale/drawing-scale.component';
import { DrawingRotationComponent } from './components/drawing-rotation/drawing-rotation.component';
import { DrawingListComponent } from './components/drawing-list/drawing-list.component';
import { FileUploadComponent } from './components/file-upload/file-upload.component';
import { FileUploadServerlessComponent } from './components/file-upload-serverless/file-upload-serverless.component';
import { DrawingListItemComponent } from './components/drawing-list-item/drawing-list-item.component';

import { ShareModule } from '@hcworkspace/share';
import { MepAuthGuard } from '@hcworkspace/mepauthenticate';
import { DrawingListModel } from './components/drawing-list/drawing-list.model';

export const drawingRoutes: Route[] = [
  { path: '', component: DrawingComponent, canActivate: [MepAuthGuard] }
];
@NgModule({
  imports: [
    FeatureToggleModule,
    ShareModule,
    FormsModule,
    CommonModule,
    RouterModule,
    HttpClientModule,
    BrowserAnimationsModule,
    UtilsCommonModule,
    DxLoadIndicatorModule,
    DxTemplateModule,
    DxPopupModule,
    DxScrollViewModule,
    DxFileUploaderModule,
    DxListModule,
    DxSelectBoxModule,
    DxButtonModule,
    DxTextBoxModule,
    DxTooltipModule,
    NgSelectModule,
    DxDataGridModule,
    TranslocoModule
  ],
  declarations: [
    DrawingSelectComponent,
    DrawingScaleComponent,
    DrawingRotationComponent,
    DrawingListComponent,
    FileUploadComponent,
    DrawingComponent,
    FileUploadServerlessComponent,
    DrawingListComponent,
    DrawingSelectComponent,
    DrawingListItemComponent,
    DrawingScaleComponent,
    DrawingRotationComponent,
    UniqueDrawingNameValidatorDirective,
    ManageDrawingsComponent
  ],
  exports: [
    DrawingSelectComponent,
    DrawingScaleComponent,
    DrawingRotationComponent,
    DrawingListComponent,
    FileUploadComponent,
    FileUploadServerlessComponent,
    DrawingSelectComponent
  ]
  
})
export class HcuiDrawingsFeatureModule {}
