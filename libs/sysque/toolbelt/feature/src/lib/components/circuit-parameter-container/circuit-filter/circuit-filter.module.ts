/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DxDataGridModule } from 'devextreme-angular';
import { SysqueSelectBoxModule } from '../../../../../../../shared/ui/src/lib/components/sysque-select-box';
import { SysqueSelectColorModule } from '../../sysque-select-color';
import { RangeNumberBoxModule } from '../range-number-box';
import { CircuitFilterComponent } from './circuit-filter.component';

@NgModule({
  declarations: [
    // CircuitFilterComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    DxDataGridModule,
    // SysqueSelectBoxModule,
    // SysqueSelectColorModule,
    // RangeNumberBoxModule
  ],
  exports: [
    // CircuitFilterComponent
  ]
})
export class CircuitFilterModule { }