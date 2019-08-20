/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { NgModule } from '@angular/core';
import { DxButtonModule } from 'devextreme-angular/ui/button';

import { OkCancelButtonsComponent } from './ok-cancel-buttons/ok-cancel-buttons.component';
import { UserConfig } from 'libs/shared/utils/user-config/src/lib/user-config';

@NgModule({
  imports: [DxButtonModule],
  declarations: [OkCancelButtonsComponent],
  providers: [UserConfig],
  exports: [OkCancelButtonsComponent]
})
export class SharedButtonsModule { }
