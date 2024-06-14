/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxButtonModule, DxListModule, DxMenuModule, DxSelectBoxModule } from 'devextreme-angular';
import { FittingPrioritizationComponent } from './fitting-prioritization.component';
import { SysqueFrameModule } from '../../../../../../shared/ui/src/lib/components/sysque-frame';
import { RouterModule, Routes } from '@angular/router';
import { SelectSystemModule } from '../select-system';
import { SysqueSelectBoxModule } from '../../../../../../shared/ui/src/lib/components/sysque-select-box';
import { FittingPrioritizationRowTemplateModule } from './fitting-prioritization-row-template/fitting-prioritization-row-template.module';
import { SysqueTextButtonModule } from '../../../../../../shared/ui/src/lib/components/sysque-text-button';
import { DxoItemDraggingModule } from 'devextreme-angular/ui/nested';
import { SysqueAlertModule } from '../../../../../../shared/ui/src/lib/components/sysque-alert';

const routes: Routes = [{ path: 'dialog/fitting-prioritization-dialog', component: FittingPrioritizationComponent }];

@NgModule({
  declarations: [FittingPrioritizationComponent],
  imports: [
    CommonModule,
    DxButtonModule,
    SysqueFrameModule,
    DxSelectBoxModule,
    SelectSystemModule,
    SysqueSelectBoxModule,
    DxMenuModule,
    DxListModule,
    FittingPrioritizationRowTemplateModule,
    SysqueTextButtonModule,
    DxoItemDraggingModule,
    SysqueAlertModule,
    RouterModule.forChild(routes),
  ],
  exports: [FittingPrioritizationComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FittingPrioritizationModule {}
