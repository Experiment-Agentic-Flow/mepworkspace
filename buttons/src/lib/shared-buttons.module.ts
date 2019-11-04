/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { DxButtonModule } from 'devextreme-angular/ui/button';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { OkCancelButtonsComponent } from './ok-cancel-buttons/ok-cancel-buttons.component';
import { UserConfig } from 'libs/shared/utils/user-config/src/lib/user-config';
import { SolveModifyCancelButtonsComponent } from './solve-modify-cancel-buttons/solve-modify-cancel-buttons.component';

export function HttpLoaderFactory(httpClient: HttpClient) {
  return new TranslateHttpLoader(httpClient, './assets/i18n', '.json');
}

@NgModule({
  imports: [DxButtonModule,
    HttpClientModule,
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpClient]
      }
    })],
  declarations:
  [
    OkCancelButtonsComponent,
    SolveModifyCancelButtonsComponent
  ],
  providers: [UserConfig],
  exports: [
    OkCancelButtonsComponent,
    SolveModifyCancelButtonsComponent
  ]
})
export class SharedButtonsModule { }
