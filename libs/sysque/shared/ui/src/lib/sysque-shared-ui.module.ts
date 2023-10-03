import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxPopupComponent, DxPopupModule, DxSelectBoxModule } from 'devextreme-angular';
import { SysQuePopupComponent } from './components/sysque-popup/sysque-popup.component';
import { SysqueSelectBoxComponent } from './components/sysque-select-box/sysque-select-box.component';

@NgModule({
  imports: [CommonModule, DxPopupModule,DxSelectBoxModule],
  declarations: [SysQuePopupComponent, SysqueSelectBoxComponent, SysqueSelectBoxComponent],
  exports: [SysQuePopupComponent, DxPopupComponent, SysqueSelectBoxComponent],
})
export class SysQueSharedUiModule {}
