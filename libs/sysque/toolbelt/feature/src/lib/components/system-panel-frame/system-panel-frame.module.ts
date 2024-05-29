/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SystemPanelFrameComponent } from './system-panel-frame.component';
import { RootPathSelectorModule } from '../root-path-selector';

@NgModule({
  declarations: [
    // SystemPanelFrameComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    // RootPathSelectorModule
  ],
  exports: [
    // SystemPanelFrameComponent
  ]
})
export class SystemPanelFrameModule { }