/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CacheService } from './cache.service';

@NgModule({
  imports: [CommonModule],
  providers: [CacheService],
})
export class TeklamepSharedCacheDbModule {}
