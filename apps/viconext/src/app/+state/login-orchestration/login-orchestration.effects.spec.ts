import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of, throwError } from 'rxjs';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { LoginOrchestrationEffects } from './login-orchestration.effects';
import { Router } from '@angular/router';
import {
  GetSession,
  MepAuthenticateFacade,
  SessionToken,
  SetToken,
  SessionAcquired
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { hot } from 'jasmine-marbles';
import { HttpClient } from '@angular/common/http';
import { MockService } from 'ng-mocks';
import { LicenseActions, LicenseService } from '@hcworkspace/shared/platform/mep-license/data-access';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
//import * as MepAuthenticateActionTypes from './mep-authenticate.actions';

describe('LoginOrchestrationEffects', () => {
  let actions$: Observable<any>;
  let effects: LoginOrchestrationEffects;
  let licenseService: LicenseService;
  beforeEach(() => {
    licenseService = MockService(LicenseService);
    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, {
              logout: () => true,
            }),
        },
        provideMockActions(() => actions$),
        { provide: LicenseService, useFactory: () => licenseService },
      ],
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), HttpClientTestingModule],
    });
    effects = TestBed.inject(LoginOrchestrationEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('setToken$', () => {
    it('should dispatch loadLicense', () => {
      actions$ = hot('-a-|', { a: new SetToken({} as SessionToken) });
      const expected = hot('-a-|', {
        a: LicenseActions.loadLicense({ customerId: '300000321148167', licenseType: 1 }),
      });
      expect(effects.setToken$).toBeObservable(expected);
    });
  });

  describe('loadLicense$', () => {
    it('should dispatch loadLicenseSuccess', () => {
      const serviceStub = TestBed.inject(LicenseService);
      const license: any = {
        licenseType: 1,
        deviceId: '0',
        accountId: 'customerId',
        coreFeature: 'FEA-LC-CORE-NAME',
      };
      const serviceSpy = spyOn(serviceStub, 'checkoutLicense').and.returnValue(of(license));
      actions$ = hot('-a-|', { a: LicenseActions.loadLicense({ customerId: 'customerId', licenseType: 1 }) });
      const expected = hot('-a-|', {
        a: LicenseActions.loadLicenseSuccess({ license }),
      });
      expect(effects.loadLicense$).toBeObservable(expected);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
    it('should emit an error action when there has been error in license checkout', () => {
      actions$ = hot('a', { a: LicenseActions.loadLicense({ customerId: 'customerId', licenseType: 1 }) });

      const serviceStub = TestBed.inject(LicenseService);
      spyOn(serviceStub, 'checkoutLicense').and.returnValue(throwError('test-error'));

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      subject.loadLicense$.subscribe((result) => expect(result.type).toEqual(LicenseActions.loadLicenseFailure.type));
    });
  });

  describe('getSession$', () => {
    it('should dispatch GetSession', () => {
      const license: any = {
        licenseType: 1,
        deviceId: '0',
        accountId: 'customerId',
        coreFeature: 'FEA-LC-CORE-NAME',
      };
      actions$ = hot('-a-|', { a: LicenseActions.loadLicenseSuccess({ license }) });
      const expected = hot('-a-|', {
        a: new GetSession(),
      });
      expect(effects.getSession$).toBeObservable(expected);
    });
  });

    describe('sessionAcquired$', () => {
    it('should redirect to logout page if the user dont have access for viconext', () => {
      let response = ['test', 'data'];
      let http = TestBed.inject(HttpClient);
      const getSpy = spyOn(http, 'get').and.returnValue(of(response));

      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      const logoutSpy = spyOn(mepAuthenticateFacade, 'logout').and.callFake(() => {});
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a:   new SessionAcquired });
      expect(subject.sessionAcquired$).toBeObservable(actions$ as any);
      expect(getSpy).toHaveBeenCalled();
      expect(logoutSpy).toHaveBeenCalled();
    });

    it('should redirect to takeoff manager page as default if the user has access for viconext', () => {
      const featureFlags = ['VicoNext_Access'];
      const httpClient = TestBed.inject(HttpClient);
      const httpClientGetSpy = spyOn(httpClient, 'get').and.returnValue(of(featureFlags));

      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      actions$ = hot('a', { a: new SessionAcquired });

      expect(subject.sessionAcquired$).toBeObservable(actions$ as any);
      expect(httpClientGetSpy).toHaveBeenCalled();
      expect(routerSpy).toHaveBeenCalledWith(['graphical-takeoff']);
    });
  });
});
