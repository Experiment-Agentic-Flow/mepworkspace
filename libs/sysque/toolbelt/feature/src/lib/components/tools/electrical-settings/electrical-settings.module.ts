/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ElectricalSettingsComponent } from './electrical-settings.component';
import { DxButtonModule, DxSelectBoxModule, DxSwitchModule, DxTooltipModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { SysqueFrameModule } from '../../../../../../../shared/ui/src/lib/components/sysque-frame';

@NgModule({
  declarations: [
    // ElectricalSettingsComponent
  ],
  imports: [
    CommonModule,
    DxButtonModule,
    DxSelectBoxModule,
    DxSwitchModule,
    DxTooltipModule,
    FormsModule,
    // SysqueFrameModule
  ],
  exports: [
    // ElectricalSettingsComponent
  ]
})
export class ElectricalSettingsModule { }