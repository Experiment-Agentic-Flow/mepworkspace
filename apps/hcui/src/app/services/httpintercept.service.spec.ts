import { HttpErrorResponse } from '@angular/common/http';
import { inject, TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { WbsConfig } from '@hcworkspace/hcui/wbs/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { using } from 'jasmine-test-cases';
import { of, throwError } from 'rxjs';
import { HttpinterceptService } from './httpintercept.service';

describe('HttpinterceptService', () => {
  const wbsConfig: WbsConfig = <any>{ organizerURI: 'org.connect', connectEcomURI: 'ecom.connect' };

  beforeEach(() => {
    const logsFacade: LogsFacade = <any>{
      saveLog: () => {},
    };
    const mepAuthenticateFacade: MepAuthenticateFacade = <any>{
      token$: of(),
    };
    const licenseFacade: LicenseFacade = <any>{
      license$: of(),
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      providers: [
        HttpinterceptService,
        { provide: WbsConfig, useFactory: () => wbsConfig },
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacade },
        { provide: LogsFacade, useFactory: () => logsFacade },
      ],
    });
  });

  it('should be created', inject([HttpinterceptService], () => {
    const subject = TestBed.inject(HttpinterceptService);
    expect(subject).toBeTruthy();
  }));

  it('should set skipIntercept based on header values and handle the case of skipIntercept', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.token$ = of('auth-token');

    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.license$ = of(null);

    const nextHandlerStub = { handle: () => {} };
    nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(of());

    const fakeRequest = <any>{
      clone(request) {
        return { ...request };
      },
      url: 'testURI',
      headers: {
        has: (value) => value === 'skipIntercept',
        delete() {},
      },
    };

    const hasSpy = spyOn(fakeRequest.headers, 'has').and.callThrough();
    const headerDeleteSpy = spyOn(fakeRequest.headers, 'delete');

    let translation = TestBed.inject(TranslocoService);
    let activeLangSpyOn = spyOn(translation, 'getActiveLang');
    activeLangSpyOn.and.returnValue('fr-CH');

    const subject = TestBed.inject(HttpinterceptService);
    subject.intercept(fakeRequest, <any>nextHandlerStub).subscribe(
      () => {},
      () => {}
    );

    expect(hasSpy).toHaveBeenCalledWith('skipIntercept');
    expect(headerDeleteSpy).toHaveBeenCalled();
  });

  it('should include authentication credentials for all http requests', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.token$ = of('auth-token');

    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.license$ = of(null);

    const nextHandlerStub = { handle: () => {} };
    nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(of());

    const fakeRequest = <any>{
      clone(request) {
        return { ...request };
      },
      url: 'testURI',
    };

    let translation = TestBed.inject(TranslocoService);
    let activeLangSpyOn = spyOn(translation, 'getActiveLang');
    activeLangSpyOn.and.returnValue('fr-CH');

    const subject = TestBed.inject(HttpinterceptService);
    subject.intercept(fakeRequest, <any>nextHandlerStub).subscribe(
      () => {},
      () => {}
    );

    expect(nextHandlerStub.handle).toHaveBeenCalled();
  });

  it('should include Bearer in the authentication credentials for all http requests', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.token$ = of('test-token');

    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.license$ = of(null);

    const nextHandlerStub = { handle: () => {} };
    nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(of());

    const fakeRequest = <any>{
      clone(request) {
        return { ...request };
      },
      url: 'testURI',
    };

    let translation = TestBed.inject(TranslocoService);
    let activeLangSpyOn = spyOn(translation, 'getActiveLang');
    const activeLanguage = 'en-US';
    activeLangSpyOn.and.returnValue(activeLanguage);

    const subject = TestBed.inject(HttpinterceptService);
    subject.intercept(fakeRequest, <any>nextHandlerStub).subscribe(
      () => {},
      () => {}
    );

    expect(nextHandlerStub.handle).toHaveBeenCalled();
    
  });

  // See note on licence in ts file for why this has been disabled.
  xit('should include license credentials for all http requests when present', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.token$ = of('auth-token');

    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.license$ = of(<any>{ id: 'license-id' });

    const nextHandlerStub = { handle: () => {} };
    nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(of());
    const fakeRequest = <any>{
      clone(request) {
        return { ...request };
      },
      url: 'testURI',
    };

    let translation = TestBed.inject(TranslocoService);
    let activeLangSpyOn = spyOn(translation, 'getActiveLang');
    activeLangSpyOn.and.returnValue('de-CH');

    const subject = TestBed.inject(HttpinterceptService);
    subject.intercept(fakeRequest, <any>nextHandlerStub).subscribe(
      () => {},
      () => {}
    );

    expect(nextHandlerStub.handle).toHaveBeenCalled();
  });

  it('should NOT log authentication http request failures', () => {
    const logsFacade = TestBed.inject(LogsFacade);
    const logSpy = spyOn(logsFacade, 'saveLog');

    const nextHandlerStub = { handle: () => {} };
    nextHandlerStub.handle = jasmine
      .createSpy('handle')
      .and.returnValue(throwError(new HttpErrorResponse({ status: 401 })));

    const fakeRequest = <any>{
      clone(request) {
        return { ...request };
      },
      url: 'testURI',
    };

    const subject = TestBed.inject(HttpinterceptService);
    subject.intercept(fakeRequest, <any>nextHandlerStub).subscribe(
      () => {},
      () => {}
    );

    expect(logSpy).not.toHaveBeenCalled();
  });

  it('should not log any non authentication related http request failures', () => {
    const logsFacade = TestBed.inject(LogsFacade);
    const logSpy = spyOn(logsFacade, 'saveLog');

    const nextHandlerStub = { handle: () => {} };
    nextHandlerStub.handle = jasmine
      .createSpy('handle')
      .and.returnValue(throwError(new HttpErrorResponse({ status: 500 })));

    const fakeRequest = <any>{
      clone(request) {
        return { ...request };
      },
      url: 'testURI',
    };

    const subject = TestBed.inject(HttpinterceptService);
    subject.intercept(fakeRequest, <any>nextHandlerStub).subscribe(
      () => {},
      () => {}
    );

    expect(logSpy).not.toHaveBeenCalled();
  });

  using
    .cases(['ecom.connect'], ['org.connect'])
    .it('should not include license credentials for http requests that have organizer or ecom connect URI ', (url) => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.token$ = of('auth-token');

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of(<any>{ id: 'license-id' });

      const nextHandlerStub = { handle: () => {} };
      nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(of());
      const fakeRequest = <any>{
        clone(request) {
          return { ...request };
        },
        url: url,
      };

      let translation = TestBed.inject(TranslocoService);
      let activeLangSpyOn = spyOn(translation, 'getActiveLang');
      const activeLanguage = 'de-CH';
      activeLangSpyOn.and.returnValue(activeLanguage);

      const subject = TestBed.inject(HttpinterceptService);
      subject.intercept(fakeRequest, <any>nextHandlerStub).subscribe(
        () => {},
        () => {}
      );

      expect(nextHandlerStub.handle).toHaveBeenCalled();
    });
});
