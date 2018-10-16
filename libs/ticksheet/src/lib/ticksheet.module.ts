import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffTicksheetComponent } from './components/takeoff-ticksheet/takeoff-ticksheet.component';
import { DetachedTicksheetComponent } from './components/detached-ticksheet/detached-ticksheet.component';
import { DxDataGridModule, DxSelectBoxModule, DxTextBoxModule } from 'node_modules/devextreme-angular';
@NgModule({
  imports: [
    CommonModule,
    DxDataGridModule,
    DxSelectBoxModule,
    DxTextBoxModule
  ],
  declarations: [TakeoffTicksheetComponent, DetachedTicksheetComponent],
  exports: [TakeoffTicksheetComponent]
})
export class TicksheetModule {}
