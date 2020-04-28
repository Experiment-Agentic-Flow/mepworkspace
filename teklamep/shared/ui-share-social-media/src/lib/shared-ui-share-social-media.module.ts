/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SocialMediaComponent } from './Components/social-media/social-media.component';

@NgModule({
  imports: [CommonModule],
  declarations: [SocialMediaComponent],
  exports: [SocialMediaComponent]
})
export class SharedUiShareSocialMediaModule {}
