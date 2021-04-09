/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContentDataService } from './content-data.service';

@NgModule({
  imports: [CommonModule],
  providers: [ContentDataService]
})
export class TeklamepContentbrowserUtilModule {}
