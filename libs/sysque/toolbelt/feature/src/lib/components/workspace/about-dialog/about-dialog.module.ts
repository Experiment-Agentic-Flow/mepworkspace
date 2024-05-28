/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AboutDialogComponent } from './about-dialog.component';
import { DxButtonModule } from 'devextreme-angular';

@NgModule({
  declarations: [
    // AboutDialogComponent
  ],
  imports: [
    CommonModule,
    DxButtonModule
  ],
  exports: [
    // AboutDialogComponent
  ]
})
export class AboutDialogModule { }