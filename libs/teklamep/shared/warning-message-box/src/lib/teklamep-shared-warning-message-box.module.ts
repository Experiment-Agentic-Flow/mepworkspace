/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageBoxComponent } from './message-box/message-box.component';
import { TeklamepSharedButtonModule } from '@hcworkspace/teklamep/shared/button';

@NgModule({
  imports: [CommonModule, TeklamepSharedButtonModule],
  declarations: [MessageBoxComponent],
  exports: [MessageBoxComponent]
})
export class TeklamepSharedWarningMessageBoxModule {}
