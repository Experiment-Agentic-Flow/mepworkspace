import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  DxPopupModule,
  DxTextBoxModule,
  DxDropDownBoxModule,
  DxSelectBoxModule,
  DxButtonModule,
  DxTemplateModule,
} from 'devextreme-angular';
import { SysQuePopupComponent } from './components/sysque-popup/sysque-popup.component';
import { FormsModule } from '@angular/forms';
import { CanvasAlertComponent } from '../../../../../../libs/shared/estimating/annotations/feature/src/lib/components/canvas-alert/canvas-alert.component';

@NgModule({
  imports: [
    CommonModule,
    DxPopupModule,
    DxTextBoxModule,
    DxDropDownBoxModule,
    DxButtonModule,
    DxSelectBoxModule,
    FormsModule,
    DxTemplateModule,
    CommonModule,
    DxButtonModule,
    DxPopupModule,
    DxTemplateModule,

  ],
  declarations: [SysQuePopupComponent, CanvasAlertComponent ],
  exports: [SysQuePopupComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SysQueSharedUiModule {}
