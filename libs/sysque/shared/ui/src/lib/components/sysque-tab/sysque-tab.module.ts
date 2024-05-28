import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SysqueTabComponent } from './sysque-tab.component';
import { DxTabPanelModule, DxTemplateModule } from 'devextreme-angular';

@NgModule({
  declarations: [
    // SysqueTabComponent
  ],
  imports: [CommonModule, DxTabPanelModule, DxTemplateModule],
  exports: [
    // SysqueTabComponent
  ],
})
export class SysqueTabModule {}
