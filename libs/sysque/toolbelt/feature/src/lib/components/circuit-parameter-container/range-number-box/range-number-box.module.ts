/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxNumberBoxModule } from 'devextreme-angular';
import { RangeNumberBoxComponent } from './range-number-box.component';

@NgModule({
  declarations: [
    // RangeNumberBoxComponent
  ],
  imports: [
    CommonModule,
    DxNumberBoxModule
  ],
  exports: [
    // RangeNumberBoxComponent
  ]
})
export class RangeNumberBoxModule { }