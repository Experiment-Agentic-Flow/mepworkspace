/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { TeklamepProductselectorShellModule } from '@hcworkspace/teklamep/productselector/shell';
import { RouterModule } from '@angular/router';
import { BrowserModule } from '@angular/platform-browser';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { TeklamepSharedErrorModule } from '@hcworkspace/teklamep/shared/error';
import { environment } from '../environments/environment';

describe('AppComponent', () => {
  let app: AppComponent;
  let fixture: ComponentFixture<AppComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        BrowserModule,
        RouterModule.forRoot([], { relativeLinkResolution: 'legacy' }),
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

  beforeEach(() => {
    fixture = TestBed.createComponent(AppComponent);
    app = fixture.debugElement.componentInstance;
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create the app', () => {
    expect(app).toBeTruthy();
  });

  it(`should have as title 'productselector'`, () => {
    expect(app.title).toEqual('productselector');
  });

  it('test right click event', () => {
    const event = { preventDefault: () => {} };
    const spy = spyOn(event, 'preventDefault');

    app.onRightClick(event);

    expect(spy).toHaveBeenCalledTimes(1);
  });
});
