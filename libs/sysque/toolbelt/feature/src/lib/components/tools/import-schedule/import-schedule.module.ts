/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DxButtonModule } from 'devextreme-angular/ui/button';
import { SysqueFrameModule } from '../../../../../../../shared/ui/src/lib/components/sysque-frame';
import { SysqueAlertModule } from '../../../../../../../shared/ui/src/lib/components/sysque-alert';
import { ImportScheduleComponent } from './import-schedule.component';

@NgModule({
  declarations: [
    // ImportScheduleComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    DxButtonModule,
    // SysqueFrameModule,
    // SysqueAlertModule
  ],
  exports: [
    // ImportScheduleComponent
  ]
})
export class ImportScheduleModule { }