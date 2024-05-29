/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApplyIdComponent } from './apply-id.component';
import { SysqueFrameModule } from '../../../../../../../shared/ui/src/lib/components/sysque-frame';
import { SysqueAlertModule } from '../../../../../../../shared/ui/src/lib/components/sysque-alert';
import { DxButtonModule } from 'devextreme-angular';

@NgModule({
  declarations: [
    // ApplyIdComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    // SysqueFrameModule,
    // SysqueAlertModule,
    DxButtonModule
  ],
  exports: [
    // ApplyIdComponent
  ]
})
export class ApplyIdModule { }