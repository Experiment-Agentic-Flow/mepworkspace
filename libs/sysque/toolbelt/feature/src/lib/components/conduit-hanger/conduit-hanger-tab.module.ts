/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConduitHangerTabComponent } from './conduit-hanger-tab.component';
import { SysqueTabModule } from '../../../../../../shared/ui/src/lib/components/sysque-tab';

@NgModule({
  declarations: [
    // ConduitHangerTabComponent
  ],
  imports: [
    CommonModule,
    // SysqueTabModule
  ],
  exports: [
    // ConduitHangerTabComponent
  ]
})
export class ConduitHangerTabModule { }