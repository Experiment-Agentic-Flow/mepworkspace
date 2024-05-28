/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SysQueContextMenuComponent } from './sysque-context-menu.component';
import { DxContextMenuModule } from 'devextreme-angular';

@NgModule({
  declarations: [
    // SysQueContextMenuComponent
  ],
  imports: [CommonModule, DxContextMenuModule],
  exports: [
    // SysQueContextMenuComponent
  ],
})
export class SysqueContextMenuModule {}
