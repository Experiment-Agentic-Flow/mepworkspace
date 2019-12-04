import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { HotkeyModule } from 'angular2-hotkeys';

import { AppComponent } from './app.component';
import { SymbolPointsModule } from '@hcworkspace/symbol-points';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    HotkeyModule.forRoot(),
    SymbolPointsModule,
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule {}
