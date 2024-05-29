/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DxButtonModule, DxSelectBoxModule, DxNumberBoxModule } from 'devextreme-angular';
import { SysqueAlertModule } from '../../../../../../../shared/ui/src/lib/components/sysque-alert/sysque-alert.module';
import { ConduitHangerAttributesComponent } from './conduit-hanger-attributes.component';

@NgModule({
  declarations: [
    // ConduitHangerAttributesComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    DxButtonModule,
    DxSelectBoxModule,
    DxNumberBoxModule,
    // SysqueAlertModule
  ],
  exports: [
    // ConduitHangerAttributesComponent
  ]
})
export class ConduitHangerAttributesModule { }