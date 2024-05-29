/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PanelCircuitFilterComponent } from './panel-circuit-filter.component';
import { SysqueSelectBoxModule } from '../../../../../../../shared/ui/src/lib/components/sysque-select-box';
import { RangeNumberBoxModule } from '../range-number-box';
import { SysqueSelectColorModule } from '../../sysque-select-color';
import { DxDataGridModule } from 'devextreme-angular';

@NgModule({
  declarations: [
    // PanelCircuitFilterComponent
  ],
  imports: [
    CommonModule,
    // SysqueSelectBoxModule,
    // RangeNumberBoxModule,
    // SysqueSelectColorModule,
    DxDataGridModule
  ],
  exports: [
    // PanelCircuitFilterComponent
  ]
})
export class PanelCircuitFilterModule { }