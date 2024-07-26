/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed, waitForAsync } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { map, of } from 'rxjs';

describe('AppComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      declarations: [AppComponent],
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

  it('should set transloco active language', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    const translocoService = TestBed.inject(TranslocoService);
    const translocoServiceeSpy = spyOn(translocoService, 'setActiveLang');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(translocoServiceeSpy).toHaveBeenCalled();
  });

  it('should send GetUILanguage request and return en if null', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const messageHandler = TestBed.inject(DotNetRequestMessageService);
    const messageHandlerSpy = spyOn(messageHandler, 'sendRequestAsync').and.returnValue(Promise.resolve(null));
    fixture.componentInstance.getUILanguage().pipe(map((res) => {
      expect(messageHandlerSpy).toHaveBeenCalled();
      expect(res).toEqual('en');
    }))
  });

  it('should send GetUILanguage request and return en if en-en', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const messageHandler = TestBed.inject(DotNetRequestMessageService);
    const messageHandlerSpy = spyOn(messageHandler, 'sendRequestAsync').and.returnValue(Promise.resolve('en-en'));
    fixture.componentInstance.getUILanguage().pipe(map((res) => {
      expect(messageHandlerSpy).toHaveBeenCalled();
      expect(res).toEqual('en');
    }))
  });

  it('should send GetUILanguage request and return nl if nl-nl', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const messageHandler = TestBed.inject(DotNetRequestMessageService);
    const messageHandlerSpy = spyOn(messageHandler, 'sendRequestAsync').and.returnValue(Promise.resolve('nl-nl'));
    fixture.componentInstance.getUILanguage().pipe(map((res) => {
      expect(messageHandlerSpy).toHaveBeenCalled();
      expect(res).toEqual('nl');
    }))
  });

  it('should send GetUILanguage request and return de if de-de', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const messageHandler = TestBed.inject(DotNetRequestMessageService);
    const messageHandlerSpy = spyOn(messageHandler, 'sendRequestAsync').and.returnValue(Promise.resolve('de-de'));
    fixture.componentInstance.getUILanguage().pipe(map((res) => {
      expect(messageHandlerSpy).toHaveBeenCalled();
      expect(res).toEqual('de');
    }))
  });

  it('should send GetUILanguage request and return de if fr-fr', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const messageHandler = TestBed.inject(DotNetRequestMessageService);
    const messageHandlerSpy = spyOn(messageHandler, 'sendRequestAsync').and.returnValue(Promise.resolve('fr-fr'));
    fixture.componentInstance.getUILanguage().pipe(map((res) => {
      expect(messageHandlerSpy).toHaveBeenCalled();
      expect(res).toEqual('fr');
    }))
  });

  it('should send GetUILanguage request and return ro if ro-ro', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const messageHandler = TestBed.inject(DotNetRequestMessageService);
    const messageHandlerSpy = spyOn(messageHandler, 'sendRequestAsync').and.returnValue(Promise.resolve('ro-ro'));
    fixture.componentInstance.getUILanguage().pipe(map((res) => {
      expect(messageHandlerSpy).toHaveBeenCalled();
      expect(res).toEqual('ro');
    }))
  });
});
