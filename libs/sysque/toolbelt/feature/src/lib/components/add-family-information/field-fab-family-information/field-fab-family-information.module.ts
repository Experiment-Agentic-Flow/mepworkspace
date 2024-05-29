/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxButtonModule } from 'devextreme-angular';
import { SysqueAlertModule } from '../../../../../../../shared/ui/src/lib/components/sysque-alert';
import { FieldFabFamilyInformation } from './field-fab-family-information.component';

@NgModule({
  declarations: [
    // FieldFabFamilyInformation
  ],
  imports: [
    CommonModule,
    DxButtonModule,
    // SysqueAlertModule
  ],
  exports: [
    // FieldFabFamilyInformation
  ]
})
export class FieldFabFamilyInformationModule { }