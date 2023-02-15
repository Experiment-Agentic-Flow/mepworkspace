/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';

import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';

import { HangersDataAccessModule } from '@hcworkspace/hangers/data-access';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { environment } from '../environments/environment';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoRootModule } from './transloco-root.module';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    StoreModule.forRoot([]),
    EffectsModule.forRoot([]),
    RouterModule.forRoot([], { relativeLinkResolution: 'legacy' }),
    HangersDataAccessModule.forRoot(),
    TranslocoModule,
    TranslocoRootModule,
    TranslocoLocaleModule.forRoot(),
  ],
  providers: [
    { provide: 'calculationApiURL', useValue: environment.apiUrl }
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
