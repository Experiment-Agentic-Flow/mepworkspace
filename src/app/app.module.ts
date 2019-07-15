import { BrowserModule } from '@angular/platform-browser';
import { NgModule, ErrorHandler } from '@angular/core';

import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';
import { StoreModule } from '@ngrx/store';
import { reducers, metaReducers } from './reducers';

import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import {ErrorHandlerService} from '../../../../libs/es/element-selector-shell/src/lib/error-handler.service'
import { EsElementSelectorShellModule } from '@contentselectorworkspacenew/es/element-selector-shell';
import {SharedErrorModule} from "@contentselectorworkspacenew/shared/error";
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    EsElementSelectorShellModule,
    RouterModule.forRoot([], { initialNavigation: 'enabled' }),
    StoreModule.forRoot({}),
    StoreDevtoolsModule.instrument({ name: 'Element Selector', maxAge: 50 }),
    SharedErrorModule,
    // RouterModule.forRoot([
    //   { path: 'error', component: MessageAlertComponent },

    //   { path: '**', redirectTo: 'error', pathMatch: 'full' }
    // ]),
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpClient]
      }
    })
  ],
  providers: [ErrorHandlerService],
  bootstrap: [AppComponent]
})
export class AppModule {}
export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');


  
}