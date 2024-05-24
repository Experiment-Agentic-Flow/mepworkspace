/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AssignProjectParameterValuesComponent } from './assign-project-parameter-values.component';
import { SysqueFrameModule } from '../../../../../../shared/ui/src/lib/components/sysque-frame';
import { SysqueTextButtonModule } from '../../../../../../shared/ui/src/lib/components/sysque-text-button';
import { SysqueAlertModule } from '../../../../../../shared/ui/src/lib/components/sysque-alert';
import { DxListModule, DxButtonModule } from 'devextreme-angular';

@NgModule({
  declarations: [
    // AssignProjectParameterValuesComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    // SysqueFrameModule,
    // SysqueTextButtonModule,
    DxListModule,
    // SysqueAlertModule,
    DxButtonModule
  ],
  exports: [
    // AssignProjectParameterValuesComponent
  ]
})
export class AssignProjectParameterValuesModule { }