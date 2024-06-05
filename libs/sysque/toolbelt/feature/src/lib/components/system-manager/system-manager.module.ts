/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DxButtonModule, DxMenuModule, DxListModule } from 'devextreme-angular';
import { SystemManagerComponent } from './system-manager.component';
import { SysqueFrameModule } from '../../../../../../shared/ui/src/lib/components/sysque-frame';
import { SysqueTextButtonModule } from '../../../../../../shared/ui/src/lib/components/sysque-text-button';
import { SysqueAlertModule } from '../../../../../../shared/ui/src/lib/components/sysque-alert';
import { SystemManagerRowTemplateModule } from './system-manager-row-template';
import { RouterModule, Routes } from '@angular/router';
import { SysqueContextMenuModule } from 'libs/sysque/shared/ui/src/lib/components/sysque-context-menu';

const routes: Routes = [
  { path: 'dialog/system-manager-dialog', component: SystemManagerComponent } 
];

@NgModule({
  declarations: [SystemManagerComponent],
  imports: [
    CommonModule,
    FormsModule,
    DxButtonModule,
    DxMenuModule,
    DxListModule,
    SysqueFrameModule,
    SysqueTextButtonModule,
    SysqueAlertModule,
    SysqueContextMenuModule,
    SystemManagerRowTemplateModule,
    RouterModule.forChild(routes)
  ],
  exports: [SystemManagerComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class SystemManagerModule {}
