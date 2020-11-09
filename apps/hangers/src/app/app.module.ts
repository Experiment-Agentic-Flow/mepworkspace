import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';

import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';

import { HangersDataAccessModule, hangersReducer } from '@hcworkspace/hangers/data-access'
import { StoreModule } from '@ngrx/store';

@NgModule({
  declarations: [AppComponent],
  imports: [BrowserModule,
     RouterModule.forRoot([], { initialNavigation: 'enabled' }),
     HangersDataAccessModule,
    ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule {}
