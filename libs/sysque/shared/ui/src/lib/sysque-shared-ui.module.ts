import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxPopupModule } from 'devextreme-angular';
import { SysQuePopupComponent } from './components/sysque-popup/sysque-popup.component';

@NgModule({
  imports: [CommonModule, DxPopupModule],
  declarations: [SysQuePopupComponent],
  exports: [SysQuePopupComponent],
})
export class SysQueSharedUiModule {}
