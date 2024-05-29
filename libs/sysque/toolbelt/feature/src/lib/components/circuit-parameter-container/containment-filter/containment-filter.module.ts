/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContainmentFilterComponent } from './containment-filter.component';
import { SysqueSelectBoxModule } from '../../../../../../../shared/ui/src/lib/components/sysque-select-box';
import { DxDataGridModule } from 'devextreme-angular';

@NgModule({
  declarations: [
    // ContainmentFilterComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    // SysqueSelectBoxModule,
    DxDataGridModule
  ],
  exports: [
    // ContainmentFilterComponent
  ]
})
export class ContainmentFilterModule { }