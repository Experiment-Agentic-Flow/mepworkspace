/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContentDataService } from './content-data.service';
import { TeklamepSharedContentServiceModule } from '@hcworkspace/teklamep/shared/content-service';
import { ContentbrowserPropertiesPipe } from './pipes/contentbrowser-properties.pipe';

@NgModule({
  imports: [CommonModule, TeklamepSharedContentServiceModule],
  providers: [ContentDataService],
  declarations: [ContentbrowserPropertiesPipe],
})
export class TeklamepContentbrowserUtilModule {}
