/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { DxButtonModule } from 'devextreme-angular/ui/button';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { OkCancelButtonsComponent } from './ok-cancel-buttons/ok-cancel-buttons.component';
import { UserConfig } from 'libs/shared/utils/user-config/src/lib/user-config';
import { ConnectModifyCancelButtonsComponent } from './connect-modify-cancel-buttons/connect-modify-cancel-buttons.component';

@NgModule({
  imports: [DxButtonModule,
    HttpClientModule,
    TranslocoModule],
  declarations:
    [
      OkCancelButtonsComponent,
      ConnectModifyCancelButtonsComponent
    ],
  providers: [UserConfig],
  exports: [
    OkCancelButtonsComponent,
    ConnectModifyCancelButtonsComponent
  ]
})
export class SharedButtonsModule { }
