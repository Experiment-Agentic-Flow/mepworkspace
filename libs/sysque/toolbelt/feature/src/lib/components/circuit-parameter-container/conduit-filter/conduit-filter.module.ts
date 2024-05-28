/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DxDataGridModule } from 'devextreme-angular';
import { SysqueSelectBoxModule } from '../../../../../../../shared/ui/src/lib/components/sysque-select-box';

import { ConduitFilterComponent } from './conduit-filter.component';

@NgModule({
  declarations: [
    // ConduitFilterComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    DxDataGridModule,
    // SysqueSelectBoxModule
  ],
  exports: [
    // ConduitFilterComponent
  ]
})
export class ConduitFilterModule { }