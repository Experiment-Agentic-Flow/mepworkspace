/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxRadioGroupModule, DxSelectBoxModule, DxListModule, DxButtonModule } from 'devextreme-angular';
import { AddProjectParameterComponent } from './add-project-parameter.component';
import { RouterModule, Routes } from '@angular/router';
import { SysqueRadioButtonOptionsLineModule } from '../../../../../../shared/ui/src/lib/components/sysque-radio-button-options-line';
import { AlertModule } from '../../../../../../shared/ui/src/lib/components/alert';

const routes: Routes = [{ path: 'dialog/add-new-project-parameter', component: AddProjectParameterComponent }];

@NgModule({
  declarations: [AddProjectParameterComponent],
  imports: [
    CommonModule,
    DxRadioGroupModule,
    DxSelectBoxModule,
    DxListModule,
    DxButtonModule,
    AlertModule,    ,
    SysqueRadioButtonOptionsLineModule,
    RouterModule.forChild(routes)
  ],
  exports: [AddProjectParameterComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AddProjectParameterModule {}
