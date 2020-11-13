import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';

import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';

import { HangersDataAccessModule } from '@hcworkspace/hangers/data-access';

@NgModule({
  declarations: [AppComponent],
  imports: [BrowserModule, RouterModule.forRoot([], { initialNavigation: 'enabled' }), HangersDataAccessModule],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule {}
