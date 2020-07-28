/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { TeklamepSystemmanagerShellModule } from '@hcworkspace/teklamep/systemmanager/shell';

import { AppComponent } from './app.component';

@NgModule({
  declarations: [AppComponent],
  imports: [BrowserModule, TeklamepSystemmanagerShellModule],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule {}
