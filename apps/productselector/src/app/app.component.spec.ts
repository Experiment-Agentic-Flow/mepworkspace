/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { TeklamepProductselectorShellModule } from '@hcworkspace/teklamep/productselector/shell';
import { RouterModule } from '@angular/router';
import { BrowserModule } from '@angular/platform-browser';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { TeklamepSharedErrorModule } from '@hcworkspace/teklamep/shared/error';
import { environment } from '../environments/environment';

describe('AppComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        BrowserModule,
        RouterModule.forRoot([]),
        EffectsModule.forRoot([]),
        StoreModule.forRoot(
          {},
          {
            runtimeChecks: {
              strictStateImmutability: false,
              strictActionImmutability: false,
              strictStateSerializability: false,
              strictActionSerializability: false
            }
          }
        ),
        TeklamepSharedErrorModule,
        TeklamepProductselectorShellModule
      ],
      declarations: [AppComponent],
      providers: [
        { provide: 'msdsApiUrl', useValue: environment.apiUrl },
        {
          provide: 'trimbleIdentityUrl',
          useValue: environment.trimbleIdentityUrl
        }
      ]
    }).compileComponents();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.debugElement.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have as title 'productselector'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.debugElement.componentInstance;
    expect(app.title).toEqual('productselector');
  });
});
