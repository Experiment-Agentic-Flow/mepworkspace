/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DxButtonModule } from 'devextreme-angular/ui/button';
import { AnnotationSettingsComponent } from './annotation-settings.component';
import { SysqueFrameModule } from '../../../../../../../shared/ui/src/lib/components/sysque-frame';
import { SysqueAlertModule } from '../../../../../../../shared/ui/src/lib/components/sysque-alert';
import { AnnotationSettingsTabModule } from './annotation-settings-tab';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [{ path: 'dialog/annotation-settings-dialog', component: AnnotationSettingsComponent }];

@NgModule({
  declarations: [AnnotationSettingsComponent],
  imports: [
    CommonModule,
    FormsModule,
    DxButtonModule,
    SysqueFrameModule,
    SysqueAlertModule,
    AnnotationSettingsTabModule,
    RouterModule.forChild(routes),
  ],
  exports: [AnnotationSettingsComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class AnnotationSettingsModule {}
