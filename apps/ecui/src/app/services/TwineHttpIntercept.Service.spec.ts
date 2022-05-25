/* TODO: Revisit Angular 11
import { TestBed, inject, tick, fakeAsync } from '@angular/core/testing';

import { RouterTestingModule } from '@angular/router/testing';
import { empty, of, throwError } from 'rxjs';
import { TwineHttpInterceptService } from './TwineHttpIntercept.Service';
import { Router } from '@angular/router';
import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { AuthFacade, CredentialService } from '@twineworkspace/twine-persist';
import { Store } from '@ngrx/store';
import { LicenseService } from '@twineworkspace/meplicense';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { LicenseConfig } from '../../../../../libs/meplicense/src/lib/config/LicenseConfig';
import { LicenseConfigService } from '../../../../../libs/meplicense/src/lib/config/LicenseConfigService';
import { Customer } from '@twineworkspace/meplicense';

describe('TwineHttpInterceptService', () => {
  const customer: Customer = {
    id: '11',
    name: 'test',
    ebsAccountNumber: '',
    licenseType: 'emsNamed',
  };
  const router = {
    navigate() {},
  };
  const authFacade: AuthFacade = <any>{
    token$: of(),
  };
  const credentialServiceMock = jasmine.createSpyObj('CredentialService', [
    'tpassUrl',
    'isSessionValid',
    'loginAuthViaTpass',
  ]);
  const mockLicenseService = jasmine.createSpyObj('LicenseService', ['getCustomer', 'activateLicense']);
  beforeEach(() => {
    const storeStub = <any>{
      select(selector: any) {
        return empty();
      },
      dispatch(action: any) {},
    };
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, HttpClientModule, HttpClientTestingModule],
      providers: [
        TwineHttpInterceptService,
        { provide: Router, useFactory: () => router },
        { provide: AuthFacade, useFactory: () => authFacade },
        { provide: CredentialService, useValue: credentialServiceMock },
        { provide: Store, useValue: storeStub },
        { provide: LicenseService, useValue: mockLicenseService },
        { provide: LicenseConfigService, useValue: {} },
      ],
    });
  });

  it('should be created', inject([TwineHttpInterceptService], (service: TwineHttpInterceptService) => {
    expect(service).toBeTruthy();
  }));

  it('should include authentication credentials for all http requests', () => {
    const authFacade = TestBed.get(AuthFacade);
    authFacade.token$ = of('auth-token');
    const nextHandlerStub = { handle: () => {} };
    nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(of());
    const fakeRequest = <any>{
      clone(request) {
        return { ...request };
      },
    };

    const subject = TestBed.get(TwineHttpInterceptService);
    subject.intercept(fakeRequest, <any>nextHandlerStub).subscribe(
      () => {},
      () => {}
    );

    expect(nextHandlerStub.handle).toHaveBeenCalledWith(
      jasmine.objectContaining({
        setHeaders: { 'X-Application': 'EstimationConstruct' },
      })
    );
  });

  it('should NOT log authentication http request failures', () => {
    const router = TestBed.get(Router);
    spyOn(router, 'navigate');

    const nextHandlerStub = {
      handle: () => {
        return of(undefined);
      },
    };
    nextHandlerStub.handle = jasmine
      .createSpy('handle')
      .and.returnValue(throwError(new HttpErrorResponse({ status: 401 })));

    const subject = TestBed.get(TwineHttpInterceptService);
    subject.intercept(<any>{ clone() {} }, <any>nextHandlerStub).subscribe(
      () => {},
      () => {}
    );
  });

  it('should log all non authentication related http request failures', () => {
    const router = TestBed.get(Router);
    spyOn(router, 'navigate');

    const nextHandlerStub = { handle: () => {} };
    nextHandlerStub.handle = jasmine
      .createSpy('handle')
      .and.returnValue(throwError(new HttpErrorResponse({ status: 500, error: new ErrorEvent('ERROR_HTTP_FAILURE') })));

    const subject = TestBed.get(TwineHttpInterceptService);
    subject.intercept(<any>{ clone() {} }, <any>nextHandlerStub).subscribe(
      () => {},
      () => {}
    );
  });
  it('should custoer claim missing handle request', () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate');

    const nextHandlerStub = { handle: () => {} };
    nextHandlerStub.handle = jasmine
      .createSpy('handle')
      .and.returnValue(throwError(new HttpErrorResponse({ status: 400, error: 'Customer claim is missing' })));

    const subject = TestBed.get(TwineHttpInterceptService);
    subject.intercept(<any>{ clone() {} }, <any>nextHandlerStub).subscribe(
      () => {},
      () => {}
    );
  });
  it('should route not found related http request failures', () => {
    const router = TestBed.inject(Router);
    const spy = spyOn(router, 'navigate');

    const nextHandlerStub = { handle: () => {} };
    nextHandlerStub.handle = jasmine
      .createSpy('handle')
      .and.returnValue(
        throwError(
          new HttpErrorResponse({ status: 404, error: new ErrorEvent('ERROR_HTTP_FAILURE'), url: 'Not found' })
        )
      );

    const subject = TestBed.inject(TwineHttpInterceptService);
    subject.intercept(<any>{ clone() {} }, <any>nextHandlerStub).subscribe(
      () => {},
      () => {}
    );
    expect(spy).toHaveBeenCalled();
  });

  it('should route 504 gateway timeout related http request failures', () => {
    const router = TestBed.inject(Router);
    const spy = spyOn(router, 'navigate');

    const nextHandlerStub = { handle: () => {} };
    nextHandlerStub.handle = jasmine
      .createSpy('handle')
      .and.returnValue(
        throwError(
          new HttpErrorResponse({ status: 0, statusText:"Unknown Error", error: new ErrorEvent('ERROR_HTTP_FAILURE'), url: 'Time Out' })
        )
      );

    const subject = TestBed.inject(TwineHttpInterceptService);
    subject.intercept(<any>{ clone() {} }, <any>nextHandlerStub).subscribe(
      () => {},
      () => {}
    );
    expect(spy).toHaveBeenCalled();
  });
  
  it('should route not found license related http request', () => {
    const router = TestBed.inject(Router);
    const spy = spyOn(router, 'navigate');
    const configStub: CredentialService = TestBed.inject(CredentialService);
    configStub.licenseURI = 'http://service/license';
    const nextHandlerStub = { handle: () => {} };
    nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(
      throwError(
        new HttpErrorResponse({
          status: 404,
          error: new ErrorEvent('ERROR_HTTP_FAILURE'),
          url: configStub.licenseURI,
        })
      )
    );

    const subject = TestBed.inject(TwineHttpInterceptService);
    subject.intercept(<any>{ clone() {} }, <any>nextHandlerStub).subscribe(
      () => {},
      () => {}
    );
    expect(spy).toHaveBeenCalled();
  });

  it('should route not authorised related http request failures', () => {
    const router = TestBed.inject(Router);
    const spy = spyOn(router, 'navigate');
    let nextHandlerStub = { handle: () => {} };
    nextHandlerStub.handle = jasmine
      .createSpy('handle')
      .and.returnValue(throwError(new HttpErrorResponse({ status: 500, error: 'UNHANDLED' })));

    nextHandlerStub = { handle: () => {} };
    nextHandlerStub.handle = jasmine
      .createSpy('handle')
      .and.returnValue(throwError(new HttpErrorResponse({ status: 500, error: 'USER_NOT_IN_PROJECT' })));

    const subject = TestBed.inject(TwineHttpInterceptService);
    subject.intercept(<any>{ clone() {} }, <any>nextHandlerStub).subscribe(
      () => {},
      () => {}
    );
    expect(spy).toHaveBeenCalled();
  });

  it('should activate license', fakeAsync(() => {
    const configStub: LicenseConfig = TestBed.inject(LicenseConfigService);
    configStub.licenseURI = 'http://service/license';
    configStub.licenseType = 'EmsNamed';
    configStub.coreFeature = 'FEA-SUB-EST-GC-BASE';
    const results = [];
    const subject = TestBed.inject(TwineHttpInterceptService);
    mockLicenseService.getCustomer.and.returnValue(of(customer));
    localStorage.setItem('license', JSON.stringify({ activationComplete: true }));
    subject.licenseActivation().subscribe((result) => {
      results.push(result);
    });
    tick(5000);
    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(subject.licenseActivated).toBeTruthy();
    localStorage.setItem('license', JSON.stringify({ activationComplete: false }));
    subject.licenseActivated = false;
    subject.licenseActivation().subscribe((result) => {
      results.push(result);
    });
    tick(5000);
    expect(subject.licenseActivated).toBeFalsy();
  }));
});
*/