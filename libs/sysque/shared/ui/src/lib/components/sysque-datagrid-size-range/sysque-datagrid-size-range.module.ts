/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SysqueDatagridSizeRangeComponent } from './sysque-datagrid-size-range.component';
import { DxDataGridModule, DxSortableModule } from 'devextreme-angular';
import { SysqueSelectBoxModule } from '../sysque-select-box';

@NgModule({
  declarations: [
    SysqueDatagridSizeRangeComponent
  ],
  imports: [
    CommonModule, 
    DxDataGridModule, 
    // SysqueSelectBoxModule, 
    DxSortableModule
  ],
  exports: [
    // SysqueDatagridSizeRangeComponent
  ],
})
export class SysqueDatagridSizeRangeModule {}
