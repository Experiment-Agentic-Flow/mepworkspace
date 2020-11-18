import { TestBed, inject } from '@angular/core/testing';
import { HttpinterceptService } from './httpintercept.service';
import { AuthFacade, LicenseFacade, PersistConfigService } from '@hcworkspace/persist';
import { LogsFacade } from '@hcworkspace/logger';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { PersistConfig } from '@hcworkspace/data-models/estimate-models';
import { TopazDataAccessConfig } from 'libs/shared/content-providers/topaz/data-access/src/lib/config/topaz-data-access.config';

describe('HttpinterceptService', () => {
  
  const config: TopazDataAccessConfig = <any>{topazURI: "testTopaz"};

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
        { provide: TopazDataAccessConfig, useFactory: () => config },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: AuthFacade, useFactory: () => authFacade},
        { provide: LogsFacade, useFactory: () => logsFacade}
      
      ]
    });
  });

  it('should be created', inject([HttpinterceptService], () => {
    const subject = TestBed.inject(HttpinterceptService);
    expect(subject).toBeTruthy();
  }));

  it('should include authentication credentials for all http requests', () => {
    const authFacade = TestBed.inject(AuthFacade);
    authFacade.token$ = of('auth-token');

    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.license$ = of(null);

    const nextHandlerStub = { handle: ()=>{} };
    nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(of());

    const fakeRequest = <any>{ 
      clone(request) { return ({...request}); } 
    };

    let translation = TestBed.inject(TranslocoService);
    let activeLangSpyOn = spyOn(translation, 'getActiveLang');
    activeLangSpyOn.and.returnValue('fr-CH');

    const subject = TestBed.inject(HttpinterceptService);
    subject.intercept(fakeRequest, <any>nextHandlerStub).subscribe(()=>{}, ()=> {});
    
    expect(nextHandlerStub.handle).toHaveBeenCalledWith(jasmine.objectContaining({
      setHeaders: { 
        Authorization: 'auth-token', 
        'Accept-Language': 'fr-CH' }
    }));
  });

  it('should include add Bearer in authentication credentials for all http requests that start with the current topaz uri in the PersistConfig', () => {
    const authFacade = TestBed.inject(AuthFacade);
    authFacade.token$ = of('test-token');   

    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.license$ = of(null);

    const nextHandlerStub = { handle: ()=>{} };
    nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(of());

    const fakeRequest = <any>{ 
      clone(request) { return ({...request}); } 
    };

    fakeRequest.url = "testTopaz"

    let translation = TestBed.inject(TranslocoService);
    let activeLangSpyOn = spyOn(translation, 'getActiveLang');
    activeLangSpyOn.and.returnValue('en-us');

    const subject = TestBed.inject(HttpinterceptService);
    subject.intercept(fakeRequest, <any>nextHandlerStub).subscribe(()=>{}, ()=> {});
    
    expect(nextHandlerStub.handle).toHaveBeenCalledWith(jasmine.objectContaining({
      setHeaders: { 
        Authorization: 'Bearer test-token', 
        'Accept-Language': 'en-us' }
    }));
  });

  it('should include license credentials for all http requests when present', () => {
    const authFacade = TestBed.inject(AuthFacade);
    authFacade.token$ = of('auth-token');

    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.license$ = of(<any>{ id: 'license-id' });

    const nextHandlerStub = { handle: ()=>{} };
    nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(of());
    const fakeRequest = <any>{ 
      clone(request) { return ({...request}); } 
    };

    let translation = TestBed.inject(TranslocoService);
    let activeLangSpyOn = spyOn(translation, 'getActiveLang');
    activeLangSpyOn.and.returnValue('de-CH');

    const subject = TestBed.inject(HttpinterceptService);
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

    const logsFacade = TestBed.inject(LogsFacade);
    const logSpy = spyOn(logsFacade, 'saveLog')
    
    const nextHandlerStub = { handle: ()=>{} };
    nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(throwError(new HttpErrorResponse({ status: 401 })));

    const fakeRequest = <any>{ 
      clone(request) { return ({...request}); } 
    };

    const subject = TestBed.inject(HttpinterceptService);
    subject.intercept(fakeRequest, <any>nextHandlerStub).subscribe(()=>{}, ()=> {});

    expect(logSpy).not.toHaveBeenCalled();
    
  });

  it('should log all non authentication related http request failures', () => {

    const logsFacade = TestBed.inject(LogsFacade);
    const logSpy = spyOn(logsFacade, 'saveLog')
    
    const nextHandlerStub = { handle: ()=>{} };
    nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(throwError(new HttpErrorResponse({ status: 500 })));

    const subject = TestBed.inject(HttpinterceptService);
    subject.intercept(<any>{ clone() {}}, <any>nextHandlerStub).subscribe(()=>{}, ()=> {});

    expect(logSpy).toHaveBeenCalled();
  });
});
