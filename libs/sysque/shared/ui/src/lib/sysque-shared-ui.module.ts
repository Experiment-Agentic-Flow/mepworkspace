import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxPopupModule } from 'devextreme-angular';
import { SysQuePopupComponent } from './components/sysque-popup/sysque-popup.component';
import { AppShellComponent } from './components/app-shell/app-shell.component';
import { SysqueToolbeltFeatureModule } from '@hcworkspace/sysque/toolbelt/feature';

@NgModule({
  imports: [CommonModule, DxPopupModule, SysqueToolbeltFeatureModule],
  declarations: [SysQuePopupComponent, AppShellComponent],
  exports: [SysQuePopupComponent, AppShellComponent],
})
export class SysQueSharedUiModule {}
