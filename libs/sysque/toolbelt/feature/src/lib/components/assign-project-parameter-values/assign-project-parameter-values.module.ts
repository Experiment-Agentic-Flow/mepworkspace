/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AssignProjectParameterValuesComponent } from './assign-project-parameter-values.component';
import { SysqueFrameModule } from '../../../../../../shared/ui/src/lib/components/sysque-frame';
import { SysqueTextButtonModule } from '../../../../../../shared/ui/src/lib/components/sysque-text-button';
import { SysqueAlertModule } from '../../../../../../shared/ui/src/lib/components/sysque-alert';
import { DxListModule, DxButtonModule } from 'devextreme-angular';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  { path: 'dialog/project-data-dialog', component: AssignProjectParameterValuesComponent },
];

@NgModule({
  declarations: [AssignProjectParameterValuesComponent],
  imports: [
    CommonModule,
    FormsModule,
    SysqueFrameModule,
    SysqueTextButtonModule,
    DxListModule,
    SysqueAlertModule,
    DxButtonModule,
    RouterModule.forChild(routes),
  ],
  exports: [AssignProjectParameterValuesComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class AssignProjectParameterValuesModule {}
