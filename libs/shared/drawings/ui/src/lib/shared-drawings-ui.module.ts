import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxTemplateModule } from 'devextreme-angular';
import { ThumbnailCellTemplateComponent } from './components/templates/thumbnail-cell-template/thumbnail-cell-template.component';
import { HasAnnotationCellTemplateComponent } from './components/templates/has-annotation-cell-template/has-annotation-cell-template.component';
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
    HasAnnotationCellTemplateComponent
  ],
  exports: [
    ThumbnailCellTemplateComponent,
    HasAnnotationCellTemplateComponent
  ]
})
export class SharedDrawingsUiModule { }
