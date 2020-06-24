/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VirtualArrayPipe } from './virtual-array.pipe';

@NgModule({
  imports: [CommonModule],
  declarations: [VirtualArrayPipe],
  exports: [VirtualArrayPipe]
})
export class TeklamepSharedUtilsPipesVirtualArrayModule {}
