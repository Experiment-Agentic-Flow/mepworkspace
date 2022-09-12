/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TeklamepSharedCacheDbModule } from '@hcworkspace/teklamep/shared/cache-db';

@NgModule({
  imports: [CommonModule, TeklamepSharedCacheDbModule],
})
export class TeklamepSharedContentServiceModule {}
