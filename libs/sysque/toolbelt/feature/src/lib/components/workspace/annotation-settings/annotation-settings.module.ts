/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DxButtonModule } from 'devextreme-angular/ui/button';
import { AnnotationSettingsComponent } from './annotation-settings.component';
import { SysqueFrameModule } from '../../../../../../../shared/ui/src/lib/components/sysque-frame';
import { SysqueAlertModule } from '../../../../../../../shared/ui/src/lib/components/sysque-alert';
import { AnnotationSettingsTabModule } from './annotation-settings-tab';

@NgModule({
  declarations: [
    // AnnotationSettingsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    DxButtonModule,
    // SysqueFrameModule,
    // SysqueAlertModule,
    // AnnotationSettingsTabModule,
  ],
  exports: [
    // AnnotationSettingsComponent
  ],
})
export class AnnotationSettingsModule {}
