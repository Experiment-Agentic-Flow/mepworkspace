/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageAlertComponent } from './message-alert/message-alert.component';
import { DxToastModule, DxButtonModule } from 'devextreme-angular';
import { SnackbarModule } from 'ngx-snackbar';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { AngularFontAwesomeModule } from 'angular-font-awesome';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { ErrorHandlerService } from './error-service/error-handler.service';

export function HttpLoaderFactory(httpClient: HttpClient) {
  return new TranslateHttpLoader(httpClient, './assets/i18n/', '.json');
}
@NgModule({
  imports: [
    CommonModule,
    DxToastModule,
    DxButtonModule,
    SnackbarModule,
    NgbModule,
    AngularFontAwesomeModule,
    HttpClientModule,
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpClient]
      }
    })
  ],
  declarations: [MessageAlertComponent],
  providers: [ErrorHandlerService],
  exports: [MessageAlertComponent]
})
export class SharedErrorModule { }
