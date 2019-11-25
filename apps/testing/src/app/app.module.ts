import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';

import { AppComponent } from './app.component';
import { SymbolPointsModule } from '@hcworkspace/symbol-points';

@NgModule({
  declarations: [AppComponent],
  imports: [BrowserModule, SymbolPointsModule],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule {}
