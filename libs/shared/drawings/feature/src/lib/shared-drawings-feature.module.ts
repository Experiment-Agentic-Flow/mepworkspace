import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FileUploadComponent } from './components/file-upload/file-upload.component';
import { TranslocoModule } from '@ngneat/transloco';
import { DxFileUploaderModule, DxLoadIndicatorModule, DxTemplateModule, DxPopupModule, DxScrollViewModule, DxListModule, DxSelectBoxModule, DxButtonModule, DxTextBoxModule, DxTooltipModule, } from 'devextreme-angular';
import { DrawingScaleComponent } from './components/drawing-scale/drawing-scale.component';
import { DrawingRotationComponent } from './components/drawing-rotation/drawing-rotation.component';
import { FormsModule } from '@angular/forms';
import { FileUploadServerlessComponent } from './components/file-upload-serverless/file-upload-serverless.component';
  
@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    FormsModule,
    DxLoadIndicatorModule,
    DxTemplateModule,
    DxPopupModule,
    DxScrollViewModule,
    DxListModule,
    DxSelectBoxModule,
    DxButtonModule, 
    DxTextBoxModule,
    DxTooltipModule,
    DxFileUploaderModule
  ],
  declarations: [DrawingScaleComponent,DrawingRotationComponent, FileUploadComponent, FileUploadServerlessComponent],
  exports: [DrawingScaleComponent,DrawingRotationComponent, FileUploadComponent, FileUploadServerlessComponent]

})
export class SharedDrawingsFeatureModule {}