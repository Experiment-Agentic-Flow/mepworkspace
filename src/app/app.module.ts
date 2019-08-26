/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';

import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';

import { PsProductSelectorShellModule } from '@contentselectorworkspacenew/ps/product-selector-shell';
import { SharedErrorModule } from '@contentselectorworkspacenew/shared/error';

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
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule {}
