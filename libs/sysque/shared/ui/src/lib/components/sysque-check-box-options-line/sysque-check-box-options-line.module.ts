/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SysqueCheckboxOptionsLineComponent } from './sysque-check-box-options-line.component';
import { DxCheckBoxModule } from 'devextreme-angular';

@NgModule({
  declarations: [
    // SysqueCheckboxOptionsLineComponent
  ],
  imports: [
    CommonModule,
    DxCheckBoxModule
  ],
  exports: [
    // SysqueCheckboxOptionsLineComponent
  ]
})
export class SysqueCheckBoxOptionsLineModule { }
