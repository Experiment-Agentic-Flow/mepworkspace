/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AddFittingModeComponent } from './add-fitting-mode.component';
import { AddFittingTabModule } from '../add-fitting-tab/add-fitting-tab.module';
import { ResultContainerModule } from '../result-container';
import { AddFittingPanelFrameModule } from '../add-fitting-panel-frame';
import { DxButtonModule, DxPopupModule } from 'devextreme-angular';
import { SysqueAlertModule } from '../../../../../../shared/ui/src/lib/components/sysque-alert';

@NgModule({
  declarations: [
    // AddFittingModeComponent
  ],
  imports: [
    CommonModule,
    // AddFittingTabModule,
    // ResultContainerModule,
    DxPopupModule,
    // AddFittingPanelFrameModule,
    // SysqueAlertModule,
    DxButtonModule
  ],
  exports: [
    // AddFittingModeComponent
  ]
})
export class AddFittingModeModule { }