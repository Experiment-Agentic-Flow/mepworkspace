import { TestBed, inject } from '@angular/core/testing';
import { HttpinterceptService } from './httpintercept.service';
import { AuthFacade, LicenseFacade } from '@hcworkspace/persist';
import { LogsFacade } from '@hcworkspace/logger';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('HttpinterceptService', () => {

  beforeEach(() => {
    const logsFacade: LogsFacade = <any> {
      saveLog: () => {}
    }
    const authFacade: AuthFacade = <any> {
      token$: of()
    }
    const licenseFacade: LicenseFacade = <any> {
      license$: of()
    }
    
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.init()],
      providers: [
        HttpinterceptService, 
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: AuthFacade, useFactory: () => authFacade},
        { provide: LogsFacade, useFactory: () => logsFacade}
      
      ]
    });
  });

  it('should be created', inject([HttpinterceptService], () => {
    const subject = TestBed.get(HttpinterceptService);
    expect(subject).toBeTruthy();
  }));

  it('should include authentication credentials for all http requests', () => {
    const authFacade = TestBed.get(AuthFacade);
    authFacade.token$ = of('auth-token');

    const licenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.license$ = of(null);

    const nextHandlerStub = { handle: ()=>{} };
    nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(of());

    const fakeRequest = <any>{ 
      clone(request) { return ({...request}); } 
    };

    let translation: TranslocoService = TestBed.get(TranslocoService);
    let activeLangSpyOn = spyOn(translation, 'getActiveLang');
    activeLangSpyOn.and.returnValue('fr-CH');

    const subject = TestBed.get(HttpinterceptService);
    subject.intercept(fakeRequest, <any>nextHandlerStub).subscribe(()=>{}, ()=> {});
    
    expect(nextHandlerStub.handle).toHaveBeenCalledWith(jasmine.objectContaining({
      setHeaders: { 
        Authorization: 'auth-token', 
        'Accept-Language': 'fr-CH' }
    }));
  });

  it('should include license credentials for all http requests when present', () => {
    const authFacade = TestBed.get(AuthFacade);
    authFacade.token$ = of('auth-token');

    const licenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.license$ = of({ id: 'license-id' });

    const nextHandlerStub = { handle: ()=>{} };
    nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(of());
    const fakeRequest = <any>{ 
      clone(request) { return ({...request}); } 
    };

    let translation: TranslocoService = TestBed.get(TranslocoService);
    let activeLangSpyOn = spyOn(translation, 'getActiveLang');
    activeLangSpyOn.and.returnValue('de-CH');

    const subject = TestBed.get(HttpinterceptService);
    subject.intercept(fakeRequest, <any>nextHandlerStub).subscribe(()=>{}, ()=> {});

    expect(nextHandlerStub.handle).toHaveBeenCalledWith(jasmine.objectContaining({
      setHeaders: { 
        ['x-licenseid']: 'license-id', 
        Authorization: 'auth-token',
        'Accept-Language': 'de-CH'
      } 
    }));
  });

  it('should NOT log authentication http request failures', () => {

    const logsFacade = TestBed.get(LogsFacade);
    const logSpy = spyOn(logsFacade, 'saveLog')
    
    const nextHandlerStub = { handle: ()=>{} };
    nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(throwError(new HttpErrorResponse({ status: 401 })));

    const fakeRequest = <any>{ 
      clone(request) { return ({...request}); } 
    };

    const subject = TestBed.get(HttpinterceptService);
    subject.intercept(fakeRequest, <any>nextHandlerStub).subscribe(()=>{}, ()=> {});

    expect(logSpy).not.toHaveBeenCalled();
    
  });

  it('should log all non authentication related http request failures', () => {

    const logsFacade = TestBed.get(LogsFacade);
    const logSpy = spyOn(logsFacade, 'saveLog')
    
    const nextHandlerStub = { handle: ()=>{} };
    nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(throwError(new HttpErrorResponse({ status: 500 })));

    const subject = TestBed.get(HttpinterceptService);
    subject.intercept(<any>{ clone() {}}, <any>nextHandlerStub).subscribe(()=>{}, ()=> {});

    expect(logSpy).toHaveBeenCalled();
  });
});
