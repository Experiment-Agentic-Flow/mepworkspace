/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MarkTextPipe } from './mark-text.pipe';

@NgModule({
  imports: [CommonModule],
  declarations: [MarkTextPipe],
  exports: [MarkTextPipe]
})
export class TeklamepSharedUtilsPipesMarkTextModule {}
