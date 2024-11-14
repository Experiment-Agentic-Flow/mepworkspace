/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DxButtonModule, DxSelectBoxModule, DxNumberBoxModule } from 'devextreme-angular';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    DxButtonModule,
    DxSelectBoxModule,
    DxNumberBoxModule
  ]
})
export class ConduitHangerAttributesModule { }