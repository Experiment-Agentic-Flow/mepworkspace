/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed, waitForAsync } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';

describe('AppComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      declarations: [AppComponent],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false },
          },
        },
      ],
    }).compileComponents();
  }));

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.debugElement.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have as title 'hangers'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.debugElement.componentInstance;
    expect(app.title).toEqual('hangers');
  });

  it('should set transloco active language', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const translocoService = TestBed.inject(TranslocoService);
    const translocoServiceeSpy = spyOn(translocoService, 'setActiveLang');
    fixture.detectChanges();
    expect(translocoServiceeSpy).toHaveBeenCalled();
  });

  it('should send GetUILanguage request and return en if null', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const messageHandler = TestBed.inject(DotNetRequestMessageService);
    const messageHandlerSpy = spyOn(messageHandler, 'sendRequest').and.returnValue(null);
    const res = fixture.componentInstance.getUILanguage();
    expect(messageHandlerSpy).toHaveBeenCalled();
    expect(res).toEqual('en');
  });

  it('should send GetUILanguage request and return en if en-en', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const messageHandler = TestBed.inject(DotNetRequestMessageService);
    const messageHandlerSpy = spyOn(messageHandler, 'sendRequest').and.returnValue('en-en');
    const res = fixture.componentInstance.getUILanguage();
    expect(messageHandlerSpy).toHaveBeenCalled();
    expect(res).toEqual('en');
  });

  it('should send GetUILanguage request and return nl if nl-nl', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const messageHandler = TestBed.inject(DotNetRequestMessageService);
    const messageHandlerSpy = spyOn(messageHandler, 'sendRequest').and.returnValue('nl-nl');
    const res = fixture.componentInstance.getUILanguage();
    expect(messageHandlerSpy).toHaveBeenCalled();
    expect(res).toEqual('nl');
  });

  it('should send GetUILanguage request and return de if de-de', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const messageHandler = TestBed.inject(DotNetRequestMessageService);
    const messageHandlerSpy = spyOn(messageHandler, 'sendRequest').and.returnValue('de-de');
    const res = fixture.componentInstance.getUILanguage();
    expect(messageHandlerSpy).toHaveBeenCalled();
    expect(res).toEqual('de');
  });

  it('should send GetUILanguage request and return de if fr-fr', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const messageHandler = TestBed.inject(DotNetRequestMessageService);
    const messageHandlerSpy = spyOn(messageHandler, 'sendRequest').and.returnValue('fr-fr');
    const res = fixture.componentInstance.getUILanguage();
    expect(messageHandlerSpy).toHaveBeenCalled();
    expect(res).toEqual('fr');
  });

  it('should send GetUILanguage request and return ro if ro-ro', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const messageHandler = TestBed.inject(DotNetRequestMessageService);
    const messageHandlerSpy = spyOn(messageHandler, 'sendRequest').and.returnValue('ro-ro');
    const res = fixture.componentInstance.getUILanguage();
    expect(messageHandlerSpy).toHaveBeenCalled();
    expect(res).toEqual('ro');
  });
});
