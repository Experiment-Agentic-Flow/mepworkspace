import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxPopupModule, DxTextBoxModule, DxDropDownBoxModule, DxSelectBoxModule, DxButtonModule, DxTemplateModule } from 'devextreme-angular';
import { SysQuePopupComponent } from './components/sysque-popup/sysque-popup.component';
import { SysqueSystemOptionsComponent } from './components/sysque-system-options/sysque-system-options.component';
import { FormsModule } from '@angular/forms';
import { CanvasAlertComponent } from '@hcworkspace/shared/estimating/annotations/feature';

@NgModule({
  imports: [CommonModule, DxPopupModule, DxTextBoxModule, DxDropDownBoxModule,
    DxButtonModule, DxSelectBoxModule, FormsModule, DxTemplateModule],
  declarations: [SysQuePopupComponent, SysqueSystemOptionsComponent, CanvasAlertComponent],
  exports: [SysQuePopupComponent, SysqueSystemOptionsComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class SysQueSharedUiModule {}
