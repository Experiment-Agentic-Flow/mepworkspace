import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SysquePropertiesListComponent } from './sysque-properties-list.component';
import { DxTextBoxModule } from 'devextreme-angular';

@NgModule({
  declarations: [
    // SysquePropertiesListComponent
  ],
  imports: [CommonModule, DxTextBoxModule],
  exports: [
    // SysquePropertiesListComponent
  ],
})
export class SysquePropertiesListModule {}
