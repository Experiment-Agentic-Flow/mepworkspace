/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnnotationSettingsTabComponent } from './annotation-settings-tab.component';
import { SysqueTabModule } from '../../../../../../../../shared/ui/src/lib/components/sysque-tab';
import { ConduitSettingsModule } from './conduit-settings';
import { CableTrayModule } from './cable-tray';

@NgModule({
  declarations: [
    // AnnotationSettingsTabComponent
  ],
  imports: [
    CommonModule, 
    // SysqueTabModule, 
    // ConduitSettingsModule, 
    // CableTrayModule
  ],
  exports: [
    // AnnotationSettingsTabComponent
  ],
})
export class AnnotationSettingsTabModule {}
