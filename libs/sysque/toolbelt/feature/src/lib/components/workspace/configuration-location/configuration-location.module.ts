/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ConfigurationLocationComponent } from './configuration-location.component';
import { DxButtonModule } from 'devextreme-angular/ui/button';
import { SysqueFrameModule } from '../../../../../../../shared/ui/src/lib/components/sysque-frame';
import { SysqueAlertModule } from '../../../../../../../shared/ui/src/lib/components/sysque-alert';

@NgModule({
  declarations: [
    // ConfigurationLocationComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    DxButtonModule,
    // SysqueFrameModule,
    // SysqueAlertModule
  ],
  exports: [
    // ConfigurationLocationComponent
  ]
})
export class ConfigurationLocationModule { }