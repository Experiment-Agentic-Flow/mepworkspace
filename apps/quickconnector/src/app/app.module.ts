/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// import { BrowserModule } from '@angular/platform-browser';
// import { NgModule, ErrorHandler } from '@angular/core';
// import { NsNodeSolverShellModule } from '@contentselectorworkspacenew/ns/node-solver-shell';
// import { RouterModule } from '@angular/router';

// import { EffectsModule } from '@ngrx/effects';
// import { StoreModule } from '@ngrx/store';
// import { StoreDevtoolsModule } from '@ngrx/store-devtools';

// import { AppComponent } from './app.component';
// import { environment } from '../environments/environment';
// import {
//   SharedErrorModule,
//   ErrorHandlerService
// } from '@contentselectorworkspacenew/shared/error';
// import {
//   TranslocoModule,
//   TRANSLOCO_CONFIG,
//   TranslocoConfig
// } from '@ngneat/transloco';
// import { httpLoader } from './transloco.loader';
// import { HubConnection, HubConnectionBuilder } from '@microsoft/signalr';

// @NgModule({
//   declarations: [AppComponent],
//   imports: [
//     BrowserModule,
//     NsNodeSolverShellModule,
//     SharedErrorModule,
//     RouterModule.forRoot([]),
//     EffectsModule.forRoot([]),
//     StoreModule.forRoot(
//       {},
//       {
//         runtimeChecks: {
//           strictStateImmutability: false,
//           strictActionImmutability: false,
//           strictStateSerializability: false,
//           strictActionSerializability: false
//         }
//       }
//     ),
//     StoreDevtoolsModule.instrument({ name: 'Node Solver', maxAge: 50 }),
//     TranslocoModule
//   ],
//   providers: [
//     ErrorHandlerService,
//     { provide: ErrorHandler, useClass: ErrorHandlerService },
//     { provide: 'msdsApiUrl', useValue: environment.msdsApiUrl },
//     { provide: 'nsApiUrl', useValue: environment.nsApiUrl },
//     { provide: 'hubConnectionBuilder', useValue: new HubConnectionBuilder() },
//     httpLoader,
//     {
//       provide: TRANSLOCO_CONFIG,
//       useValue: {
//         availableLangs: ['en'],
//         reRenderOnLangChange: true,
//         fallbackLang: 'en',
//         defaultLang: 'en',
//         prodMode: environment.production,
//         scopeStrategy: 'shared'
//       } as TranslocoConfig
//     }
//   ],
//   bootstrap: [AppComponent]
// })
// export class AppModule {}

//---------------Delete this after QC libs move---------------
import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';

import { AppComponent } from './app.component';

@NgModule({
  declarations: [AppComponent],
  imports: [BrowserModule],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule {}
