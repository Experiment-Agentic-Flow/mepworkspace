/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { RouterTestingModule } from '@angular/router/testing';
import { EsElementSelectorShellModule } from '@contentselectorworkspacenew/es/element-selector-shell';
import { SharedErrorModule } from '@contentselectorworkspacenew/shared/error';
import { StoreModule } from '@ngrx/store';
import { RouterModule } from '@angular/router';
import { EffectsModule } from '@ngrx/effects';

describe('AppComponent', () => {
  let app: AppComponent;
  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AppComponent],
      imports: [
        RouterTestingModule,
        EsElementSelectorShellModule,
        SharedErrorModule,
        RouterModule.forRoot([]),
        EffectsModule.forRoot([]),
        StoreModule.forRoot({})
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(AppComponent);
    app = fixture.debugElement.componentInstance;
  });

  it('should create the app', () => {
    expect(app).toBeTruthy();
  });
});
