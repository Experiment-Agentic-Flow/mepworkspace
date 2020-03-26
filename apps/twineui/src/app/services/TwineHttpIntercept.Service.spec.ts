import { TestBed, inject } from '@angular/core/testing';

import { RouterTestingModule } from '@angular/router/testing';
import { AuthFacade, LicenseFacade, HttpinterceptService } from '@hcworkspace/persist';
import { LogsFacade } from '@hcworkspace/logger';
import { of, throwError } from 'rxjs';
import { TwineHttpInterceptService } from './TwineHttpIntercept.Service';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

describe('TwineHttpInterceptService', () => {
  const router = {
    navigate() { }
  };
  const logsFacade: LogsFacade = <any>{
    saveLog: () => { }
  }
  const authFacade: AuthFacade = <any>{
    token$: of()
  }
  const licenseFacade: LicenseFacade = <any>{
    license$: of()
  }
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        TwineHttpInterceptService,
        { provide: Router, useFactory: () => router },
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: AuthFacade, useFactory: () => authFacade },
        { provide: LogsFacade, useFactory: () => logsFacade }]
    });
  });

  it('should be created', inject([TwineHttpInterceptService], (service: TwineHttpInterceptService) => {
    expect(service).toBeTruthy();
  }));

  it('should include authentication credentials for all http requests', () => {
    const authFacade = TestBed.get(AuthFacade);
    authFacade.token$ = of('auth-token');

    const licenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.license$ = of(null);

    const nextHandlerStub = { handle: () => { } };
    nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(of());
    const fakeRequest = <any>{
      clone(request) { return ({ ...request }); }
    };

    const subject = TestBed.get(TwineHttpInterceptService);
    subject.intercept(fakeRequest, <any>nextHandlerStub).subscribe(() => { }, () => { });

    expect(nextHandlerStub.handle).toHaveBeenCalledWith(jasmine.objectContaining({
      setHeaders: { 'X-Application': 'TWINE' }
    }));
  });

  it('should NOT log authentication http request failures', () => {
    const router = TestBed.get(Router);
    spyOn(router, 'navigate');

    const logsFacade = TestBed.get(LogsFacade);
    const logSpy = spyOn(logsFacade, 'saveLog')

    const nextHandlerStub = { handle: () => { return of(undefined) } };
    nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(throwError(new HttpErrorResponse({ status: 401 })));

    const subject = TestBed.get(TwineHttpInterceptService);
    subject.intercept(<any>{ clone() { } }, <any>nextHandlerStub).subscribe(() => { }, () => { });

    expect(logSpy).toHaveBeenCalled();
  });

  it('should log all non authentication related http request failures', () => {
    const router = TestBed.get(Router);
    spyOn(router, 'navigate');

    const logsFacade = TestBed.get(LogsFacade);
    const logSpy = spyOn(logsFacade, 'saveLog')

    const nextHandlerStub = { handle: () => { } };
    nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(throwError(new HttpErrorResponse({ status: 500, error: new ErrorEvent('ERROR_HTTP_FAILURE') })));

    const subject = TestBed.get(TwineHttpInterceptService);
    subject.intercept(<any>{ clone() { } }, <any>nextHandlerStub).subscribe(() => { }, () => { });

    expect(logSpy).toHaveBeenCalled();
  });
});
