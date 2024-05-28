/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CurateSearchComponent } from './curate-search.component';
import { SysqueSelectBoxModule } from '../../../../../../../shared/ui/src/lib/components/sysque-select-box';
@NgModule({
  declarations: [
    // CurateSearchComponent
  ],
  imports: [
    CommonModule,
    // SysqueSelectBoxModule,
  ],
  exports: [
    // CurateSearchComponent
  ]
})
export class CurateSearchModule { }