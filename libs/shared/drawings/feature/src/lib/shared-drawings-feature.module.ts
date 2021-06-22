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
import { SharedDrawingsDataAccessModule } from '@hcworkspace/shared/drawings/data-access';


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
    DxFileUploaderModule,
    DxCheckBoxModule,
    DxButtonModule,
    NgSelectModule,
    UtilsCommonModule,
    SharedDrawingsDataAccessModule
  ],
  declarations: [DrawingScaleComponent, DrawingRotationComponent, FileUploadComponent, DrawingListActionsComponent, FileUploadServerlessComponent, UniqueDrawingNameValidatorDirective, DrawingListComponent, DrawingListItemComponent],
  exports: [DrawingScaleComponent, DrawingRotationComponent, FileUploadComponent, DrawingListActionsComponent, FileUploadServerlessComponent, UniqueDrawingNameValidatorDirective, DrawingListComponent],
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