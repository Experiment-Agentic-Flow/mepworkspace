/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { BrowserModule } from '@angular/platform-browser';
import { NgModule, ErrorHandler } from '@angular/core';

import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';

import { PsProductSelectorShellModule } from '@contentselectorworkspacenew/ps/product-selector-shell';
import {
  SharedErrorModule,
  ErrorHandlerService
} from '@contentselectorworkspacenew/shared/error';
import { environment } from '../environments/environment';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    RouterModule.forRoot([]),
    EffectsModule.forRoot([]),
    StoreModule.forRoot({}),
    StoreDevtoolsModule.instrument({ name: 'Product Selector', maxAge: 50 }),
    SharedErrorModule,
    PsProductSelectorShellModule
  ],
  providers: [
    ErrorHandlerService,
    { provide: ErrorHandler, useClass: ErrorHandlerService },
    { provide: 'msdsApiUrl', useValue: environment.apiUrl }
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
