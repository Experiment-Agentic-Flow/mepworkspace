/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SingleOptionListComponent } from './single-option-list/single-option-list.component';

@NgModule({
  imports: [CommonModule],
  declarations: [SingleOptionListComponent],
  exports: [SingleOptionListComponent]
})
export class TeklamepSharedSingleOptionListModule {}
