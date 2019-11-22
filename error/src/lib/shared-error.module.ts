/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageAlertComponent } from './message-alert/message-alert.component';
import { DxToastModule, DxButtonModule } from 'devextreme-angular';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { AngularFontAwesomeModule } from 'angular-font-awesome';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { ErrorHandlerService } from './error-service/error-handler.service';

@NgModule({
  imports: [
    CommonModule,
    DxToastModule,
    DxButtonModule,
    NgbModule,
    AngularFontAwesomeModule,
    HttpClientModule,
    TranslocoModule
  ],
  declarations: [MessageAlertComponent],
  providers: [ErrorHandlerService],
  exports: [MessageAlertComponent]
})
export class SharedErrorModule { }
