/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SysqueAlertModule } from '../../../../../../shared/ui/src/lib/components/sysque-alert';
import { DxButtonModule } from 'devextreme-angular';
import { ManageModeSrcPanelFrameModule } from '../manage-mode-src-panel-frame';
import { ManageModeDestPanelFrameModule } from '../manage-mode-dest-panel-frame';
import { ManageModeComponent } from './manage-mode.component';

@NgModule({
  declarations: [
    ManageModeComponent
  ],
  imports: [
    CommonModule,
    ManageModeSrcPanelFrameModule,
    ManageModeDestPanelFrameModule,
    SysqueAlertModule,
    DxButtonModule
  ],
  exports: [
    ManageModeComponent
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class ManageModeModule { }