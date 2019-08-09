/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { NgModule } from '@angular/core';
import { DxButtonModule } from 'devextreme-angular/ui/button';

import { OkCancelButtonsComponent } from './ok-cancel-buttons/ok-cancel-buttons.component';

@NgModule({
  imports: [DxButtonModule],
  declarations: [OkCancelButtonsComponent],
  exports: [OkCancelButtonsComponent]
})
export class SharedButtonsModule { }
