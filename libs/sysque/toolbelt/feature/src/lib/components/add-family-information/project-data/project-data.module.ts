/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DxSelectBoxModule, DxButtonModule } from 'devextreme-angular';
import { SysqueFrameModule } from '../../../../../../../shared/ui/src/lib/components/sysque-frame';
import { SysqueTextButtonModule } from '../../../../../../../shared/ui/src/lib/components/sysque-text-button';
import { SysqueAlertModule } from '../../../../../../../shared/ui/src/lib/components/sysque-alert';

import { ProjectDataComponent } from './project-data-component';

@NgModule({
  declarations: [
    // ProjectDataComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    DxSelectBoxModule,
    DxButtonModule,
    // SysqueFrameModule,
    // SysqueTextButtonModule,
    // SysqueAlertModule
  ],
  exports: [
    // ProjectDataComponent
  ]
})
export class ProjectDataModule { }