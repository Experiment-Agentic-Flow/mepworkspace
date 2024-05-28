/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DxButtonModule } from 'devextreme-angular';
import { SysqueFrameModule } from '../../../../../../shared/ui/src/lib/components/sysque-frame';
import { SysqueAlertModule } from '../../../../../../shared/ui/src/lib/components/sysque-alert';
import { AddNewSpecificationComponent } from './add-new-specification.component';

@NgModule({
  declarations: [
    // AddNewSpecificationComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    DxButtonModule,
    // SysqueFrameModule,
    // SysqueAlertModule
  ],
  exports: [
    // AddNewSpecificationComponent
  ]
})
export class AddNewSpecificationModule { }