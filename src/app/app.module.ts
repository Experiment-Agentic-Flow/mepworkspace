/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { NsNodeSolverShellModule} from '@contentselectorworkspacenew/ns/node-solver-shell';
import { RouterModule } from '@angular/router';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';


import { AppComponent } from './app.component';
import { SolutionService } from 'libs/ns/node-solver-shell/src/lib/solution-service/solution-service.service';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    NsNodeSolverShellModule,
    RouterModule.forRoot([]),
    EffectsModule.forRoot([]),
    StoreModule.forRoot({}),
    StoreDevtoolsModule.instrument({ name: 'Node Solver', maxAge: 50 }),
  ],
  providers: [
    SolutionService
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
