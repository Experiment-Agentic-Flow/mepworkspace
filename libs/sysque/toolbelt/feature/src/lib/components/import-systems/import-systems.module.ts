/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxButtonModule, DxTooltipModule } from 'devextreme-angular';
import { ImportSystemsComponent } from './import-systems.component';
import { SysqueFrameModule } from '../../../../../../shared/ui/src/lib/components/sysque-frame';
import { SysqueAlertModule } from '../../../../../../shared/ui/src/lib/components/sysque-alert';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule } from '@angular/forms';

const routes: Routes = [{ path: 'dialog/import-systems-dialog', component: ImportSystemsComponent }];

@NgModule({
  declarations: [ImportSystemsComponent],
  imports: [
    CommonModule,
    DxButtonModule,
    DxTooltipModule,
    SysqueFrameModule,
    SysqueAlertModule,
    FormsModule,
    RouterModule.forChild(routes)
  ],
  exports: [ImportSystemsComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class ImportSystemsModule {}
