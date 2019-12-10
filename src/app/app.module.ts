/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { BrowserModule } from '@angular/platform-browser';
import { NgModule, ErrorHandler } from '@angular/core';
import { NsNodeSolverShellModule} from '@contentselectorworkspacenew/ns/node-solver-shell';
import { RouterModule } from '@angular/router';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';


import { AppComponent } from './app.component';
import { environment } from '../environments/environment';
import {
  SharedErrorModule,
  ErrorHandlerService
} from '@contentselectorworkspacenew/shared/error';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    NsNodeSolverShellModule,
    SharedErrorModule,
    RouterModule.forRoot([]),
    EffectsModule.forRoot([]),
    StoreModule.forRoot({}),
    StoreDevtoolsModule.instrument({ name: 'Node Solver', maxAge: 50 }),
  ],
  providers:
  [
    ErrorHandlerService,
    { provide: ErrorHandler, useClass: ErrorHandlerService },
    { provide: 'msdsApiUrlHttp', useValue: environment.msdsApiUrlHttp },
    { provide: 'msdsApiUrlWS', useValue: environment.msdsApiUrlWS },
    { provide: 'nsApiUrl', useValue: environment.nsApiUrl }
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
