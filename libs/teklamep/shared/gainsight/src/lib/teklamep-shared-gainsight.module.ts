/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AptrinsicService } from './services/aptrinsic.service';
import { IdentifyService } from './services/identify.service';

@NgModule({
  imports: [CommonModule],
  providers: [IdentifyService, AptrinsicService],
})
export class TeklamepSharedGainsightModule {}
