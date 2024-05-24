/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DxButtonModule, DxMenuModule, DxListModule } from 'devextreme-angular';
import { SystemManagerComponent } from './system-manager.component';
import { SysqueFrameModule } from '../../../../../../shared/ui/src/lib/components/sysque-frame';
import { SysqueTextButtonModule } from '../../../../../../shared/ui/src/lib/components/sysque-text-button';
import { SysqueAlertModule } from '../../../../../../shared/ui/src/lib/components/sysque-alert';
import { SystemManagerRowTemplateModule } from './system-manager-row-template';

@NgModule({
  declarations: [
    // SystemManagerComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    DxButtonModule,
    DxMenuModule,
    DxListModule,
    // SysqueFrameModule,
    // SysqueTextButtonModule,
    // SysqueAlertModule,
    // SystemManagerRowTemplateModule
  ],
  exports: [
    // SystemManagerComponent
  ]
})
export class SystemManagerModule { }