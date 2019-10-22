import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { NsNodeSolverShellModule} from '@contentselectorworkspacenew/ns/node-solver-shell';

import { AppComponent } from './app.component';

@NgModule({
  declarations: [AppComponent],
  imports: [BrowserModule, NsNodeSolverShellModule],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule {}
