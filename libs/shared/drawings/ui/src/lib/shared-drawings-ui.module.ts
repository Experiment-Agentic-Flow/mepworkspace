import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxTemplateModule } from 'devextreme-angular';
import { ThumbnailCellTemplateComponent } from './components/templates/thumbnail-cell-template/thumbnail-cell-template.component';
import { HasAnnotationsCellTemplateComponent } from './components/templates/has-annotations-cell-template/has-annotations-cell-template.component';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedUiModule } from '@hcworkspace/shared/ui';

@NgModule({
  imports: [
    CommonModule,
    DxTemplateModule,
    SharedUiModule,
    TranslocoModule,
    TranslocoLocaleModule.init()
  ],
  declarations: [
    ThumbnailCellTemplateComponent,
    HasAnnotationsCellTemplateComponent
  ],
  exports: [
    ThumbnailCellTemplateComponent,
    HasAnnotationsCellTemplateComponent
  ]
})
export class SharedDrawingsUiModule { }
