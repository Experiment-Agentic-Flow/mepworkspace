/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { RouterTestingModule } from '@angular/router/testing';
import { TeklamepElementselectorShellModule } from '@hcworkspace/teklamep/elementselector/shell';
import { TeklamepSharedErrorModule } from '@hcworkspace/teklamep/shared/error';
import { StoreModule } from '@ngrx/store';
import { RouterModule } from '@angular/router';
import { EffectsModule } from '@ngrx/effects';
import { environment } from '../environments/environment';

describe('AppComponent', () => {
  let app: AppComponent;
  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AppComponent],
      imports: [
        RouterTestingModule,
        TeklamepElementselectorShellModule,
        TeklamepSharedErrorModule,
        RouterModule.forRoot([]),
        EffectsModule.forRoot([]),
        StoreModule.forRoot(
          {},
          {
            runtimeChecks: {
              strictStateImmutability: true,
              strictActionImmutability: true,
              strictStateSerializability: true,
              strictActionSerializability: true
            }
          }
        )
      ],
      providers: [
        { provide: 'msdsApiUrl', useValue: environment.apiUrl },
        {
          provide: 'trimbleIdentityUrl',
          useValue: environment.trimbleIdentityUrl
        }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(AppComponent);
    app = fixture.debugElement.componentInstance;
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create the app', () => {
    expect(app).toBeTruthy();
  });

  it('should prevent right click', () => {
    const event = {
      preventDefault(){}
    };
    spyOn(event, "preventDefault").and.callThrough();

    app.onRightClick(event);
    expect(event.preventDefault).toHaveBeenCalledTimes(1);
  });
});
