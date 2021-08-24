import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxTemplateModule } from 'devextreme-angular';
import { ThumbnailCellTemplateComponent } from './components/templates/thumbnail-cell-template/thumbnail-cell-template.component';

@NgModule({
  imports: [
    CommonModule,
    DxTemplateModule
  ],
  declarations: [
    ThumbnailCellTemplateComponent
  ],
  exports: [
    ThumbnailCellTemplateComponent
  ]
})
export class SharedDrawingsUiModule { }
