/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxButtonModule, DxTooltipModule } from 'devextreme-angular';
import { ImportSystemsComponent } from './import-systems.component';
import { SysqueFrameModule } from '../../../../../../shared/ui/src/lib/components/sysque-frame';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AlertModule } from '../../../../../../shared/ui/src/lib/components/alert';

const routes: Routes = [{ path: 'dialog/import-systems-dialog', component: ImportSystemsComponent }];

@NgModule({
  declarations: [ImportSystemsComponent],
  imports: [
    CommonModule,
    DxButtonModule,
    DxTooltipModule,
    SysqueFrameModule,
    AlertModule,
    FormsModule,
    RouterModule.forChild(routes),
  ],
  exports: [ImportSystemsComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class ImportSystemsModule {}
