/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ManageModeDestPanelFrameComponent } from './manage-mode-dest-panel-frame.component';
import { FormsModule } from '@angular/forms';
import { SelectSystemModule } from '../select-system';
import { SelectCategoryModule } from '../select-category';
import { CategoryScopeModule } from '../category-scope';
import { DxContextMenuModule } from 'devextreme-angular';
import { RootPathSelectorModule } from '../root-path-selector';

@NgModule({
  declarations: [
    // ManageModeDestPanelFrameComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    // SelectSystemModule,
    // SelectCategoryModule,
    // CategoryScopeModule,
    DxContextMenuModule,
    // RootPathSelectorModule
  ],
  exports: [
    // ManageModeDestPanelFrameComponent
  ]
})
export class ManageModeDestPanelFrameModule { }