/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DxSelectBoxModule, DxButtonModule } from 'devextreme-angular';
import { SysqueFrameModule } from '../../../../../../../shared/ui/src/lib/components/sysque-frame';
import { SysqueAlertModule } from '../../../../../../../shared/ui/src/lib/components/sysque-alert';
import { ApplyPanelDataComponent } from './apply-panel-data.component';

@NgModule({
  declarations: [
    // ApplyPanelDataComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    DxSelectBoxModule,
    DxButtonModule,
    // SysqueFrameModule,
    // SysqueAlertModule
  ],
  exports: [
    // ApplyPanelDataComponent
  ]
})
export class ApplyPanelDataModule { }