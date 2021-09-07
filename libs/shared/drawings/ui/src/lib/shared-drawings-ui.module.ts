import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxTemplateModule } from 'devextreme-angular';
import { ThumbnailCellTemplateComponent } from './components/templates/thumbnail-cell-template/thumbnail-cell-template.component';
import { hasAnnotationsCellTemplateComponent } from './components/templates/has-annotations-cell-template/has-annotations-cell-template.component';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

@NgModule({
  imports: [
    CommonModule,
    DxTemplateModule,
    TranslocoModule,
    TranslocoLocaleModule.init()
  ],
  declarations: [
    ThumbnailCellTemplateComponent,
    hasAnnotationsCellTemplateComponent
  ],
  exports: [
    ThumbnailCellTemplateComponent,
    hasAnnotationsCellTemplateComponent
  ]
})
export class SharedDrawingsUiModule { }
