/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LightboxComponent } from './components/lightbox/lightbox.component';
import { LightboxModule } from 'ngx-lightbox';

@NgModule({
  imports: [CommonModule, LightboxModule],
  declarations: [LightboxComponent],
  exports: [LightboxComponent],
})
export class SharedUiLightboxModule {}
