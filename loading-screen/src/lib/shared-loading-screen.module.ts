/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoadingScreenComponent } from './loading-screen/loading-screen.component';

@NgModule({
  imports: [],
  declarations: [LoadingScreenComponent],
  exports: [LoadingScreenComponent]
})
export class SharedLoadingScreenModule {}
