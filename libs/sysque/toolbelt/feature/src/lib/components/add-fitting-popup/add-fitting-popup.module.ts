/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AddFittingPopupComponent } from './add-fitting-popup.component';
import { SysqueFrameModule } from '../../../../../../shared/ui/src/lib/components/sysque-frame';
import { AddFittingModeModule } from '../add-fitting-mode';
import { ManageModeModule } from '../manage-mode';

@NgModule({
  declarations: [
    // AddFittingPopupComponent
  ],
  imports: [
    CommonModule,
    // SysqueFrameModule,
    // AddFittingModeModule,
    // ManageModeModule
  ],
  exports: [
    // AddFittingPopupComponent
  ]
})
export class AddFittingPopupModule { }