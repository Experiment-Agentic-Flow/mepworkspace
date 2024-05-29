/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RootPathSelectorComponent } from './root-path-selector.component';
import { FormsModule } from '@angular/forms';

@NgModule({
  declarations: [
    // RootPathSelectorComponent
  ],
  imports: [
    CommonModule,
    FormsModule
  ],
  exports: [
    // RootPathSelectorComponent
  ]
})
export class RootPathSelectorModule { }