import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  DxPopupModule,
  DxTextBoxModule,
  DxDropDownBoxModule,
  DxSelectBoxModule,
  DxButtonModule,
  DxTemplateModule,
  DxTemplateHost,
  DxTemplateDirective,
} from 'devextreme-angular';
import { SysQuePopupComponent } from './components/sysque-popup/sysque-popup.component';
import { SysqueSystemOptionsComponent } from '../../../../toolbelt/feature/src/lib/sysque-system-options/sysque-system-options.component';
import { FormsModule } from '@angular/forms';
import { CanvasAlertComponent } from '@hcworkspace/shared/estimating/annotations/feature';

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
