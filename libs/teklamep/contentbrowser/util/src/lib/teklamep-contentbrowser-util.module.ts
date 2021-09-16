/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContentDataService } from './content-data.service';
import { TeklamepSharedContentServiceModule } from '@hcworkspace/teklamep/shared/content-service';

@NgModule({
  imports: [CommonModule, TeklamepSharedContentServiceModule],
  providers: [ContentDataService],
})
export class TeklamepContentbrowserUtilModule {}
