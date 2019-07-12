import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';

import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';
import { StoreModule } from '@ngrx/store';
import { reducers, metaReducers } from './reducers';

import { StoreDevtoolsModule } from '@ngrx/store-devtools';

import { EsElementSelectorShellModule } from '@contentselectorworkspacenew/es/element-selector-shell';
import { SharedButtonsModule } from '@contentselectorworkspacenew/shared/buttons';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    SharedButtonsModule,
    EsElementSelectorShellModule,
    RouterModule.forRoot([], { initialNavigation: 'enabled' }),
    StoreModule.forRoot(reducers, { metaReducers }),
    StoreDevtoolsModule.instrument({ name: 'Element Selector', maxAge: 50 })
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule {}
