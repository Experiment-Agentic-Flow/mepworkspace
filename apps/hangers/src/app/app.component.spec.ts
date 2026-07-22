/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { of } from 'rxjs/internal/observable/of';

class MockDotNetRequestMessageService {
  sendRequestAsync(request: string) {
    return of('en-en');
  }
}

describe('AppComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [AppComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: DotNetRequestMessageService, useClass: MockDotNetRequestMessageService },
        provideZoneChangeDetection(),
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

  it('should set transloco active language', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    const translocoService = TestBed.inject(TranslocoService);
    const translocoServiceeSpy = jest.spyOn(translocoService, 'setActiveLang');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(translocoServiceeSpy).toHaveBeenCalled();
  });

  it('should send GetUILanguage request and return en if null', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const messageHandler = TestBed.inject(DotNetRequestMessageService);
    const messageHandlerSpy = jest.spyOn(messageHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve(null));
    fixture.componentInstance.getUILanguage().subscribe((res) => {
      expect(messageHandlerSpy).toHaveBeenCalled();
      expect(res).toEqual('en');
    });
  });

  it('should send GetUILanguage request and return en if en-en', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const messageHandler = TestBed.inject(DotNetRequestMessageService);
    const messageHandlerSpy = jest.spyOn(messageHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve('en-en'));
    fixture.componentInstance.getUILanguage().subscribe((res) => {
      expect(messageHandlerSpy).toHaveBeenCalled();
      expect(res).toEqual('en');
    });
  });

  it('should send GetUILanguage request and return nl if nl-nl', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const messageHandler = TestBed.inject(DotNetRequestMessageService);
    const messageHandlerSpy = jest.spyOn(messageHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve('nl-nl'));
    fixture.componentInstance.getUILanguage().subscribe((res) => {
      expect(messageHandlerSpy).toHaveBeenCalled();
      expect(res).toEqual('nl');
    });
  });

  it('should send GetUILanguage request and return de if de-de', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const messageHandler = TestBed.inject(DotNetRequestMessageService);
    const messageHandlerSpy = jest.spyOn(messageHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve('de-de'));
    fixture.componentInstance.getUILanguage().subscribe((res) => {
      expect(messageHandlerSpy).toHaveBeenCalled();
      expect(res).toEqual('de');
    });
  });

  it('should send GetUILanguage request and return de if fr-fr', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const messageHandler = TestBed.inject(DotNetRequestMessageService);
    const messageHandlerSpy = jest.spyOn(messageHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve('fr-fr'));
    fixture.componentInstance.getUILanguage().subscribe((res) => {
      expect(messageHandlerSpy).toHaveBeenCalled();
      expect(res).toEqual('fr');
    });
  });

  it('should send GetUILanguage request and return ro if ro-ro', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const messageHandler = TestBed.inject(DotNetRequestMessageService);
    const messageHandlerSpy = jest.spyOn(messageHandler, 'sendRequestAsync').mockReturnValue(Promise.resolve('ro-ro'));
    fixture.componentInstance.getUILanguage().subscribe((res) => {
      expect(messageHandlerSpy).toHaveBeenCalled();
      expect(res).toEqual('ro');
    });
  });
});
