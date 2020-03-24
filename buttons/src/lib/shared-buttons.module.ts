/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { DxButtonModule } from 'devextreme-angular/ui/button';
import { OkCancelButtonsComponent } from './ok-cancel-buttons/ok-cancel-buttons.component';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import { TranslocoModule } from '@ngneat/transloco';
import { PsGainsightModule } from '@contentselectorworkspacenew/ps/gainsight';

@NgModule({
  imports: [
    DxButtonModule,
    HttpClientModule,
    TranslocoModule,
    PsGainsightModule
  ],
  declarations: [OkCancelButtonsComponent],
  providers: [UserConfig],
  exports: [OkCancelButtonsComponent]
})
export class SharedButtonsModule { }
