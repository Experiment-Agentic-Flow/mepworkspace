/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed, ComponentFixture } from '@angular/core/testing';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { AppComponent } from './app.component';
import { TeklamepSharedErrorModule } from '@hcworkspace/teklamep/shared/error';
import { TeklamepQuickconnectorShellModule } from '@hcworkspace/teklamep/quickconnector/shell';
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
              strictActionSerializability: false,
            },
          }
        ),
        TeklamepSharedErrorModule,
        TeklamepQuickconnectorShellModule,
      ],
      declarations: [AppComponent],
      providers: [
        { provide: 'discoveryApiUrl', useValue: environment.discoveryApiUrl },
        { provide: 'nsApiUrl', useValue: environment.nsApiUrl },
        { provide: 'trimbleIdentityUrl', useValue: environment.trimbleIdentityUrl },
        { provide: 'gainsightKey', useValue: environment.gainsightKey },
      ],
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

  it(`should have as title 'quickconnector'`, () => {
    expect(app.title).toEqual('quickconnector');
  });

  it('test right click event', () => {
    const event = { preventDefault: () => {} };
    const spy = spyOn(event, 'preventDefault');

    app.onRightClick(event);

    expect(spy).toHaveBeenCalledTimes(1);
  });
});
