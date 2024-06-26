import { HttpErrorResponse } from '@angular/common/http';
import { inject, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { BehaviorSubject, of, skip, throwError } from 'rxjs';
import { MepAuthenticateFacade } from '../+state/mep-authenticate.facade';
import { HttpInterceptService } from './httpintercept.service';

describe('HttpInterceptService', () => {
  beforeEach(() => {
    const mepAuthenticateFacade: MepAuthenticateFacade = <any>{
      token$: of(),
    };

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
      providers: [HttpInterceptService, { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacade }],
    });
  });

  it('should be created', inject([HttpInterceptService], () => {
    const subject = TestBed.inject(HttpInterceptService);
    expect(subject).toBeTruthy();
  }));

  it('should set skipIntercept based on header values and handle the case of skipIntercept', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.token$ = of('auth-token');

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

    const translation = TestBed.inject(TranslocoService);
    const activeLangSpyOn = spyOn(translation, 'getActiveLang');
    activeLangSpyOn.and.returnValue('fr-CH');

    const subject: HttpInterceptService = TestBed.inject(HttpInterceptService);
    subject.intercept(fakeRequest, <any>nextHandlerStub).subscribe(
      () => {},
      () => {}
    );

    expect(hasSpy).toHaveBeenCalledWith('skipIntercept');
    expect(headerDeleteSpy).toHaveBeenCalled();
  });

  it('should set noAuthorization based on header values and handle the case of noAuthorization', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.token$ = of('auth-token');

    const nextHandlerStub = { handle: () => {} };
    nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(of());

    const fakeHeader = {
      delete() {},
    };

    const fakeRequest = <any>{
      clone(request) {
        return { ...request };
      },
      url: 'testURI',
      headers: {
        has: (value) => value === 'noAuthorization',
        delete() {},
      },
    };

    const hasSpy = spyOn(fakeRequest.headers, 'has').and.callThrough();
    const headerDeleteSpy = spyOn(fakeRequest.headers, 'delete').and.returnValue(fakeHeader);

    const translation = TestBed.inject(TranslocoService);
    const activeLangSpyOn = spyOn(translation, 'getActiveLang');
    activeLangSpyOn.and.returnValue('fr-CH');

    const subject: HttpInterceptService = TestBed.inject(HttpInterceptService);
    subject.intercept(fakeRequest, <any>nextHandlerStub).subscribe(
      () => {},
      () => {}
    );

    expect(hasSpy).toHaveBeenCalledWith('noAuthorization');
    expect(headerDeleteSpy).toHaveBeenCalled();
  });

  it('should include authentication credentials for all http requests', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.token$ = of('auth-token');

    const nextHandlerStub = { handle: () => {} };
    nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(of());

    const fakeRequest = {
      clone(request) {
        return { ...request };
      },
      url: 'testURI',
    } as any;

    const translation = TestBed.inject(TranslocoService);
    const activeLangSpyOn = spyOn(translation, 'getActiveLang');
    activeLangSpyOn.and.returnValue('fr-CH');

    const subject: HttpInterceptService = TestBed.inject(HttpInterceptService);
    subject.intercept(fakeRequest, nextHandlerStub as any).subscribe(
      () => {},
      () => {}
    );

    expect((nextHandlerStub.handle as jasmine.Spy).calls.argsFor(0)).toEqual([
      {
        setHeaders: {
          Authorization: 'Bearer auth-token',
          'Accept-Language': 'fr-CH',
        },
      },
    ]);
  });

  it('should include Bearer in the authentication credentials for all http requests', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.token$ = of('test-token');

    const nextHandlerStub = { handle: () => {} };
    nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(of());

    const fakeRequest = {
      clone(request) {
        return { ...request };
      },
      url: 'testURI',
    } as any;

    const translation = TestBed.inject(TranslocoService);
    const activeLangSpyOn = spyOn(translation, 'getActiveLang');
    const activeLanguage = 'en-US';
    activeLangSpyOn.and.returnValue(activeLanguage);

    const subject = TestBed.inject(HttpInterceptService);
    subject.intercept(fakeRequest, nextHandlerStub as any).subscribe(
      () => {},
      () => {}
    );

    expect((nextHandlerStub.handle as jasmine.Spy).calls.argsFor(0)).toEqual([
      {
        setHeaders: {
          Authorization: 'Bearer test-token',
          'Accept-Language': activeLanguage,
        },
      },
    ]);
  });

  describe('Authorization header', () => {
    it('should add the Authorization header value if not already set', (done) => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
  
      const token$ = new BehaviorSubject('old-token');
      mepAuthenticateFacade.token$ = token$;
  
      mepAuthenticateFacade.token$.pipe(skip(1)).subscribe((token) => {
        const fakeRequest = {
          clone(request) {
            return { ...request };
          },
          url: 'testURI',
        } as any;
  
        const translation = TestBed.inject(TranslocoService);
        const activeLangSpyOn = spyOn(translation, 'getActiveLang');
        activeLangSpyOn.and.returnValue('fr-CH');
  
        const nextHandlerStub = { handle: () => {} };
        nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(of());
  
        const subject: HttpInterceptService = TestBed.inject(HttpInterceptService);
        subject.intercept(fakeRequest, nextHandlerStub as any).subscribe(
          () => {},
          () => {}
        );
  
        expect((nextHandlerStub.handle as jasmine.Spy).calls.argsFor(0)).toEqual([
          {
            setHeaders: {
              Authorization: 'Bearer new-token',
              'Accept-Language': 'fr-CH',
            },
          },
        ]);
        done();
      });
  
      TestBed.inject(HttpInterceptService); // run constructor
  
      token$.next('new-token');
    });
    
    it('should NOT replace an existing Authorization header value', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.token$ = of('new-auth-token');

      const nextHandlerStub = { handle: () => {} };
      nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(of());

      const fakeRequest = {
        clone(request) {
          return { ...request };
        },
        url: 'testURI',
        headers: {
          has: (headerName) => headerName === 'Authorization',
          setHeaders: {},
          delete() {},
          get: () => 'Existing Bearer token',
        },
      } as any;

      const subject: HttpInterceptService = TestBed.inject(HttpInterceptService);
      subject.intercept(fakeRequest, nextHandlerStub as any).subscribe(
        () => {},
        () => {}
      );

      expect((nextHandlerStub.handle as jasmine.Spy).calls.argsFor(0)[0]).toEqual(fakeRequest);
      expect(fakeRequest.headers.get('Authorization')).toEqual('Existing Bearer token');
    });
  });
});
