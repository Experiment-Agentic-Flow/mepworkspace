/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { NsNodeSolverShellModule} from '@contentselectorworkspacenew/ns/node-solver-shell';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { AppComponent } from './app.component';
import { SolutionService } from 'libs/ns/node-solver-shell/src/lib/solution-service/solution-service.service';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    NsNodeSolverShellModule,
    EffectsModule.forRoot([]),
    StoreModule.forRoot({}),
  ],
  providers: [
    SolutionService
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
