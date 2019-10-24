/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { NsNodeSolverShellModule} from '@contentselectorworkspacenew/ns/node-solver-shell';

import { AppComponent } from './app.component';
import { SolutionService } from 'libs/ns/node-solver-shell/src/lib/solution-service/solution-service.service';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    NsNodeSolverShellModule
  ],
  providers: [
    SolutionService
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
