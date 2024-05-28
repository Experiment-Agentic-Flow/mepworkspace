/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FittingTreeViewComponent } from './fitting-tree-view.component';
import { DxTreeViewModule } from 'devextreme-angular';

@NgModule({
  declarations: [
    // FittingTreeViewComponent
  ],
  imports: [
    CommonModule,
    DxTreeViewModule
  ],
  exports: [
    // FittingTreeViewComponent
  ]
})
export class FittingTreeViewModule { }