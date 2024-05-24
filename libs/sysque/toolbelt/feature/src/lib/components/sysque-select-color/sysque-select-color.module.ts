/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxSelectBoxModule } from 'devextreme-angular';
import { SysqueSelectColorComponent } from './sysque-select-color.component';

@NgModule({
  declarations: [
    // SysqueSelectColorComponent
  ],
  imports: [
    CommonModule,
    DxSelectBoxModule
  ],
  exports: [
    // SysqueSelectColorComponent
  ]
})
export class SysqueSelectColorModule { }