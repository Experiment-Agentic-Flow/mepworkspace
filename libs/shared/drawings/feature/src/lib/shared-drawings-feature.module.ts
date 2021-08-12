import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FileUploadComponent } from './components/file-upload/file-upload.component';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { DxFileUploaderModule, DxLoadIndicatorModule, DxTemplateModule, DxPopupModule, DxScrollViewModule, DxListModule, DxSelectBoxModule, DxButtonModule, DxTextBoxModule, DxTooltipModule, DxCheckBoxModule, } from 'devextreme-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { DrawingScaleComponent } from './components/drawing-scale/drawing-scale.component';
import { DrawingRotationComponent } from './components/drawing-rotation/drawing-rotation.component';
import { FormsModule } from '@angular/forms';
import { FileUploadServerlessComponent } from './components/file-upload-serverless/file-upload-serverless.component';
import { DrawingListActionsComponent } from './components/drawing-list-actions/drawing-list-actions.component';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { DrawingListComponent } from './components/drawing-list/drawing-list.component';
import { DrawingListItemComponent } from './components/drawing-list-item/drawing-list-item.component';
import { UniqueDrawingNameValidatorDirective } from './components/drawing-list-item/unique-drawing-name.directive';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { DrawingTabComponent } from './components/drawing-tab/drawing-tab.component';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';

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
    NgbTooltipModule,
    DxFileUploaderModule,
    DxCheckBoxModule,
    DxButtonModule,
    NgSelectModule,
    UtilsCommonModule
  ],
  declarations: [DrawingScaleComponent, DrawingRotationComponent, FileUploadComponent, DrawingListActionsComponent, UniqueDrawingNameValidatorDirective, DrawingListComponent, DrawingListItemComponent, DrawingTabComponent, FileUploadServerlessComponent],
  exports: [DrawingScaleComponent, DrawingRotationComponent, FileUploadComponent, DrawingListActionsComponent, UniqueDrawingNameValidatorDirective, DrawingListComponent, DrawingTabComponent, FileUploadServerlessComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeName,
        loader: scopeLoader
      },
      multi: true
    }
  ]
})
export class SharedDrawingsFeatureModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}