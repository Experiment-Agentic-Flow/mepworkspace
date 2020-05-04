/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserInfoService } from './services/user-info.service';

@NgModule({
  imports: [CommonModule],
  providers: [UserInfoService]
})
export class TeklamepSharedUserInfoModule {}
