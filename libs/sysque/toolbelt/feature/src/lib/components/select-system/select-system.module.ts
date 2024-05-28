/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SysqueSelectBoxModule } from '../../../../../../shared/ui/src/lib/components/sysque-select-box';
import { SelectSystemComponent } from './select-system.component';

@NgModule({
  declarations: [
    // SelectSystemComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    // SysqueSelectBoxModule
  ],
  exports: [
    // SelectSystemComponent
  ]
})
export class SelectSystemModule { }