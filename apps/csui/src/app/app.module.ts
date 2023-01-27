import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import * as env from '../environments/environment';
import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { TranslocoRootModule } from './transloco-root.module';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    CommonModule,
    RouterModule.forRoot([], { relativeLinkResolution: 'legacy' }),    
    !env.environment.production ? StoreDevtoolsModule.instrument() : [],
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    TranslocoRootModule,    
    AppRoutingModule,
  ],

  bootstrap: [AppComponent],
})
export class AppModule {}
