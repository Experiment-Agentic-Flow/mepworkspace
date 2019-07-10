import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';

import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';
import { StoreModule } from '@ngrx/store';
import { reducers, metaReducers } from './reducers';

import { StoreDevtoolsModule } from '@ngrx/store-devtools';

import { EsElementSelectorShellModule } from '@contentselectorworkspacenew/es/element-selector-shell';
import {SharedErrorModule} from "@contentselectorworkspacenew/shared/error";

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    EsElementSelectorShellModule,
    RouterModule.forRoot([], { initialNavigation: 'enabled' }),
    StoreModule.forRoot({}),
    StoreDevtoolsModule.instrument({ name: 'Element Selector', maxAge: 50 }),
    SharedErrorModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule {}
