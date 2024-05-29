/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SysqueAlertModule } from '../../../../../../shared/ui/src/lib/components/sysque-alert';
import { DxButtonModule, DxPopupModule } from 'devextreme-angular';
import { ManageModeSrcPanelFrameModule } from '../manage-mode-src-panel-frame';
import { ManageModeDestPanelFrameModule } from '../manage-mode-dest-panel-frame';


@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    // ManageModeSrcPanelFrameModule,
    // ManageModeDestPanelFrameModule,
    // SysqueAlertModule,
    DxPopupModule,
    DxButtonModule
  ]
})
export class ManageModeModule { }