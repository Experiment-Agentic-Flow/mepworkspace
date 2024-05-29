/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AddFittingPanelFrameComponent } from './add-fitting-panel-frame.component';
import { SelectSystemModule } from '../select-system';
import { SysqueContextMenuModule } from '../../../../../../shared/ui/src/lib/components/sysque-context-menu';
import { SelectCategoryModule } from '../select-category';
import { CategoryScopeModule } from '../category-scope';
import { DxContextMenuModule } from 'devextreme-angular';
import { ManageBtnModule } from '../manage-btn';
import { RootPathSelectorModule } from '../root-path-selector';

@NgModule({
  declarations: [
    // AddFittingPanelFrameComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    // SelectSystemModule,
    // SysqueContextMenuModule,
    // SelectCategoryModule,
    // CategoryScopeModule,
    DxContextMenuModule,
    // ManageBtnModule,
    // RootPathSelectorModule
  ],
  exports: [
    // AddFittingPanelFrameComponent
  ]
})
export class AddFittingPanelFrameModule { }