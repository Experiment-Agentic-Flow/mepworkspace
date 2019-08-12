/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { BrowserModule } from '@angular/platform-browser';
import { NgModule, ErrorHandler } from '@angular/core';

import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { EffectsModule } from '@ngrx/effects';
import { EsElementSelectorShellModule } from '@contentselectorworkspacenew/es/element-selector-shell';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';
import { SharedErrorModule } from '@contentselectorworkspacenew/shared/error';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    EffectsModule.forRoot([]),
    EsElementSelectorShellModule,
    RouterModule.forRoot([], { initialNavigation: 'enabled' }),
    StoreModule.forRoot({}),
    StoreDevtoolsModule.instrument({ name: 'Element Selector', maxAge: 50 }),
    SharedErrorModule
  ],
  providers: [
    ErrorHandlerService,
    { provide: ErrorHandler, useClass: ErrorHandlerService }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
