/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CableTraySystemComponent } from './cable-tray-system.component';
import { DxSelectBoxModule, DxButtonModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';

@NgModule({
  declarations: [
    // CableTraySystemComponent
  ],
  imports: [
    CommonModule,
    DxSelectBoxModule,
    DxButtonModule,
    FormsModule
  ],
  exports: [
    // CableTraySystemComponent
  ]
})
export class CableTraySystemModule { }