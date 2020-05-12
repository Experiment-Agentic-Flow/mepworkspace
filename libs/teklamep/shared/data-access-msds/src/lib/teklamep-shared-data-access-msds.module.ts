/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataAccessMsdsService } from './services/data-access-msds.service';

@NgModule({
  imports: [CommonModule],
  providers: [DataAccessMsdsService]
})
export class TeklamepSharedDataAccessMsdsModule {}
