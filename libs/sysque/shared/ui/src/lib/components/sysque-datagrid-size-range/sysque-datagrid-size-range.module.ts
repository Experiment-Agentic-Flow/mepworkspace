/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SysqueDatagridSizeRangeComponent } from './sysque-datagrid-size-range.component';
import { DxDataGridModule } from 'devextreme-angular';

@NgModule({
  declarations: [SysqueDatagridSizeRangeComponent],
  imports: [CommonModule, DxDataGridModule],
  exports: [SysqueDatagridSizeRangeComponent],
})
export class SysqueDatagridSizeRangeModule {}
