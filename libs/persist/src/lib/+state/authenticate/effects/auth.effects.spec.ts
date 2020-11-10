import { TestBed } from '@angular/core/testing';
import { DataPersistence } from '@nrwl/angular';
import { Observable, of } from 'rxjs';
import { AuthEffects } from './auth.effects';
import { EffectsModule } from '@ngrx/effects';
import { provideMockStore } from '@ngrx/store/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { NxModule } from '@nrwl/angular';
import { provideMockActions } from '@ngrx/effects/testing';
import {
  Logout,
  GetSession,
  AuthenticateMcaaToken,
  SaveMcaaDetails,
  ExpireMcaaToken,
  FailedMcaaAuthentication,
  SendGainsightInfo,
  NavigateToCustomer,
  LoginViaTpass,
  SetToken,
  LoginIsValid,
  NavigateToEstimate
} from '../actions/actions';
import { McaaAuthService } from 'libs/authenticate/src/lib/services/mcaa-auth.service';
import { CookieService } from 'ngx-cookie-service';
import { FeatureFlagSuccess } from '../../license/license.actions';
import { LicenseFacade } from '../../license/license.facade';
import { MepCredentialService } from '@hcworkspace/mepauthenticate';
import { FeatureToggleData, SessionToken } from '@hcworkspace/data-models/estimate-models';
import { GainsightUser, GainsightAccount, AptrinsicService } from '@hcworkspace/gainsight';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { Router } from '@angular/router';
import { hot } from 'jasmine-marbles';
import { AuthFacade } from '../auth.facade';

describe('Auth Effects', () => {
  let actions$: Observable<any>;

  const mockMcaaAuthService = jasmine.createSpyObj('McaaAuthService', ['isTokenValid']);

  const initialState = {
    auth: {
      token: {
        uuid: 'abc',
        email: 'email',
        name: 'name'
      },
      mcaaAuthDetails: {
        mcaaToken: undefined,
        mcaaLinkDate: undefined,
        mcaaTokenExpired: undefined
      }
    },
    license: {
      license: {
        productSku: 'sku'
      }
    },
    customer: {
      customer: {
        accountId: '123',
        accountName: 'accname',
        sku: 'sku'
      }
    },
    applicationSettings: {
      companySettings: {
        region: 'UK',
        industry: 'Mechanical'
      }
    }
  };

  const aptrinsicStub = <any>{
    aptrinsicIdentify(u, a) {}
  };

  beforeEach(() => {
    const credentialService = <any>{
      logout(uuid: string) {},
      isSessionValid(token) {},
      loginAuthViaTpass() {}
    };

    const router: Router = <any>{
      navigate() {}
    };

    const authFacade: AuthFacade = <any>{
      validAuthentication$: of(),
      setToken() {}
    };

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        NxModule.forRoot(),
        //   StoreModule.forRoot({}),
        EffectsModule.forRoot([]),
        TranslocoTestingModule
      ],
      providers: [
        AuthEffects,
        DataPersistence,
        provideMockStore({ initialState }),
        { provide: Router, useFactory: () => router },
        { provide: MepCredentialService, useFactory: () => credentialService },
        { provide: McaaAuthService, useValue: mockMcaaAuthService },
        { provide: CookieService, useValue: {} },
        { provide: LicenseFacade, useValue: {} },
        { provide: AptrinsicService, useFactory: () => aptrinsicStub },
        { provide: AuthFacade, useFactory: () => authFacade },
        provideMockActions(() => actions$)
      ]
    });
  });

  describe('authLogout$ (AuthActionTypes.LOG_OUT action)', () => {
    it('should log out', () => {
      actions$ = of(new Logout('payload'));
      const credServiceStub = TestBed.inject(MepCredentialService);
      const logoutSpy = spyOn(credServiceStub, 'logout').and.callFake(() => of(true));
      const emissions = [];

      const authEffects = TestBed.inject(AuthEffects);
      authEffects.authLogout$.subscribe(x => {
        emissions.push(x);
      });

      expect(logoutSpy).toHaveBeenCalled();
    });
  });

  describe('getSession$ (AuthActionTypes.GetSession action)', () => {
    it('should get a sessions', () => {
      actions$ = of(new GetSession());
      const credServiceStub = TestBed.inject(MepCredentialService);
      const isSessionValidSpy = spyOn(credServiceStub, 'isSessionValid').and.callFake(() => of(<SessionToken>{}));
      const emissions = [];

      const authEffects = TestBed.inject(AuthEffects);
      authEffects.getSession$.subscribe(x => {
        emissions.push(x);
      });

      expect(isSessionValidSpy).toHaveBeenCalled();
    });
  });

  describe('gainSight$ (AuthActionTypes.SendGainsightInfo action)', () => {
    it('should call gainsight', () => {
      actions$ = of(new SendGainsightInfo());
      spyOn(aptrinsicStub, 'aptrinsicIdentify').and.callFake((u, a) => {});

      const userFields = new GainsightUser();
      userFields.id = 'abc';
      userFields.email = 'email';
      userFields.lastName = 'name';
      userFields.subscriptionId = 'sku';
      userFields.RegionNameCustom = 'UK';
      userFields.IndustrySettingCustom = 'Mechanical';
      userFields.BrowserLanguage = 'en-GB';

      const accountFields = new GainsightAccount();
      accountFields.id = '123';
      accountFields.name = 'accname';
      accountFields.Program = 'sku';

      const authEffects = TestBed.inject(AuthEffects);
      spyOn(authEffects, '_getBrowserCultureLang').and.returnValue('en-GB');
      authEffects.gainSight$.subscribe();

      expect(aptrinsicStub.aptrinsicIdentify).toHaveBeenCalledWith(userFields, accountFields);
    });
  });

  xdescribe('featureFlagsSet$ (FeatureFlagSuccess action)', () => {
    it('should call IsTokenValid$ if a valid MCAA cookie exists and the MCAALabor feature flag is true', () => {
      const cookieService = TestBed.inject(CookieService);

      const mcaaDetailsAsString = JSON.stringify({
        mcaaToken: 'PASSED',
        mcaaLinkDate: new Date('2019-01-01T00:00:00.000Z'),
        mcaaTokenExpired: false
      });

      cookieService.get = () => {
        return mcaaDetailsAsString;
      };

      cookieService.set = () => {};

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureMCAALabor$ = of(true);

      const featureFlags = new FeatureToggleData();
      featureFlags.TruEst_MCAA_Labor = true;
      actions$ = of(new FeatureFlagSuccess(featureFlags));
      const emissions = [];
      const authEffects = TestBed.inject(AuthEffects);
      const authEffectsSpy = spyOn(authEffects, 'isTokenValid$');
      authEffects.featureFlagsSet$.subscribe(x => {
        emissions.push(x);
      });

      expect(authEffectsSpy).toHaveBeenCalledWith(
        { mcaaToken: 'PASSED', mcaaLinkDate: '2019-01-01T00:00:00.000Z', mcaaTokenExpired: false },
        undefined,
        true
      );
    });

    it('should not call IsTokenValid$ if a valid MCAA cookie exists and the MCAALabor feature flag is false', () => {
      const cookieService = TestBed.inject(CookieService);

      const mcaaDetailsAsString = JSON.stringify({
        mcaaToken: 'PASSED',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false
      });

      cookieService.get = () => {
        return mcaaDetailsAsString;
      };

      cookieService.set = () => {};

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureMCAALabor$ = of(false);
      const featureFlags = new FeatureToggleData();
      featureFlags.TruEst_MCAA_Labor = false;

      actions$ = of(new FeatureFlagSuccess(featureFlags));
      const emissions = [];
      const authEffects = TestBed.inject(AuthEffects);
      const authEffectsSpy = spyOn(authEffects, 'isTokenValid$');
      authEffects.featureFlagsSet$.subscribe(x => {
        emissions.push(x);
      });

      expect(authEffectsSpy).not.toHaveBeenCalled();
    });

    it('should not call IsTokenValid$ if an invalid MCAA cookie exists and the MCAALabor feature flag is true', () => {
      const cookieService = TestBed.inject(CookieService);

      const mcaaDetailsAsString = JSON.stringify({
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false
      });

      cookieService.get = () => {
        return mcaaDetailsAsString;
      };

      cookieService.set = () => {};

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureMCAALabor$ = of(true);
      const featureFlags = new FeatureToggleData();
      featureFlags.TruEst_MCAA_Labor = true;
      actions$ = of(new FeatureFlagSuccess(featureFlags));
      const emissions = [];
      const authEffects = TestBed.inject(AuthEffects);
      const authEffectsSpy = spyOn(authEffects, 'isTokenValid$');
      authEffects.featureFlagsSet$.subscribe(x => {
        emissions.push(x);
      });

      expect(authEffectsSpy).not.toHaveBeenCalled();
    });

    xit('should return a SaveMcaaDetails action if a valid MCAA cookie exists and the MCAALabor feature flag is true', () => {
      // turned off as test is causing intermittent build failures on bamboo
      const cookieService = TestBed.inject(CookieService);
      mockMcaaAuthService.isTokenValid.and.returnValue(of(true));

      const mcaaDetailsAsString = JSON.stringify({
        mcaaToken: 'PASSED',
        mcaaLinkDate: new Date('2019-01-01T00:00:00.000Z'),
        mcaaTokenExpired: false
      });

      cookieService.get = () => {
        return mcaaDetailsAsString;
      };

      cookieService.set = () => {};

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureMCAALabor$ = of(true);

      const featureFlags = new FeatureToggleData();
      featureFlags.TruEst_MCAA_Labor = true;
      actions$ = of(new FeatureFlagSuccess(featureFlags));
      const emissions = [];
      const authEffects = TestBed.inject(AuthEffects);
      authEffects.featureFlagsSet$.subscribe(x => {
        emissions.push(x);
      });

      expect(emissions).toEqual([
        new SaveMcaaDetails(<any>{
          mcaaToken: 'PASSED',
          mcaaLinkDate: '2019-01-01T00:00:00.000Z',
          mcaaTokenExpired: false
        })
      ]);
    });

    it('should return an ExpireMcaaToken action if a valid MCAA cookie exists and the MCAALabor feature flag is true, but the authservice.isTokenValid returns false', () => {
      const cookieService = TestBed.inject(CookieService);
      mockMcaaAuthService.isTokenValid.and.returnValue(of(false));

      const mcaaDetailsAsString = JSON.stringify({
        mcaaToken: 'PASSED',
        mcaaLinkDate: new Date('2019-01-01T00:00:00.000Z'),
        mcaaTokenExpired: false
      });

      cookieService.get = () => {
        return mcaaDetailsAsString;
      };

      cookieService.set = () => {};

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureMCAALabor$ = of(true);

      const featureFlags = new FeatureToggleData();
      featureFlags.TruEst_MCAA_Labor = true;
      actions$ = of(new FeatureFlagSuccess(featureFlags));
      const emissions = [];
      const authEffects = TestBed.inject(AuthEffects);
      authEffects.featureFlagsSet$.subscribe(x => {
        emissions.push(x);
      });

      expect(emissions).toEqual([
        new ExpireMcaaToken(<any>{
          mcaaToken: 'PASSED',
          mcaaLinkDate: '2019-01-01T00:00:00.000Z',
          mcaaTokenExpired: true
        })
      ]);
    });
  });

  xdescribe('authenticateMcaaToken$ (AuthenticateMcaaToken action)', () => {
    it('should call setMcaaAuthCookie if mcaa token is valid', () => {
      const authEffects = TestBed.inject(AuthEffects);
      const setMcaaAuthCookieSpy = spyOn(authEffects, 'setMcaaAuthCookie');

      mockMcaaAuthService.isTokenValid.and.returnValue(of(true));

      const mcaaDetails = {
        mcaaToken: 'zzzzzzzzzzzz',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false
      };
      actions$ = of(new AuthenticateMcaaToken(mcaaDetails, true, mcaaDetails));

      const emissions = [];
      authEffects.authenticateMcaaToken$.subscribe(x => {
        emissions.push(x);
      });

      expect(setMcaaAuthCookieSpy).toHaveBeenCalled();
    });

    it('should NOT call setMcaaAuthCookie if mcaa token is invalid', () => {
      const authEffects = TestBed.inject(AuthEffects);
      const setMcaaAuthCookieSpy = spyOn(authEffects, 'setMcaaAuthCookie');

      mockMcaaAuthService.isTokenValid.and.returnValue(of(true));

      const mcaaDetails = {
        mcaaToken: 'zzzzzzzzzzzz',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false
      };
      actions$ = of(new AuthenticateMcaaToken(mcaaDetails, true, mcaaDetails));

      const emissions = [];
      authEffects.authenticateMcaaToken$.subscribe(x => {
        emissions.push(x);
      });

      expect(setMcaaAuthCookieSpy).toHaveBeenCalled();
    });

    it(
      'should return an ExpireMcaaToken action if no MCAA cookie exists and the MCAALabor feature flag is true, ' +
        'but the authservice.isTokenValid returns false and there is an existing token in the state',
      () => {
        const cookieService = TestBed.inject(CookieService);
        mockMcaaAuthService.isTokenValid.and.returnValue(of(false));

        const existingMcaaAuthDetails = {
          mcaaToken: 'PASSED',
          mcaaLinkDate: new Date('01/01/2019'),
          mcaaTokenExpired: false
        };

        const mcaaAuthDetails = {
          mcaaToken: 'FAILED',
          mcaaLinkDate: new Date('02/01/2019'),
          mcaaTokenExpired: false
        };

        cookieService.set = () => {};

        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.featureMCAALabor$ = of(true);
        const isAtLogonCheck = false;

        actions$ = of(new AuthenticateMcaaToken(mcaaAuthDetails, isAtLogonCheck, existingMcaaAuthDetails));
        const emissions = [];
        const authEffects = TestBed.inject(AuthEffects);
        authEffects.authenticateMcaaToken$.subscribe(x => {
          emissions.push(x);
        });
        expect(emissions).toEqual([
          new ExpireMcaaToken(<any>{
            mcaaToken: 'FAILED',
            mcaaLinkDate: new Date('02/01/2019'),
            mcaaTokenExpired: true
          })
        ]);
      }
    );

    it(
      'should return a FailedMcaaAuthentication action if no mcaa token exists in state and ' +
        'the MCAALabor feature flag is true, but the authservice.isTokenValid returns false and not isAtLogonCheck',
      () => {
        const cookieService = TestBed.inject(CookieService);
        mockMcaaAuthService.isTokenValid.and.returnValue(of(false));

        const mcaaAuthDetails = {
          mcaaToken: 'PASSED',
          mcaaLinkDate: new Date('01/01/2019'),
          mcaaTokenExpired: false
        };

        cookieService.set = () => {};

        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.featureMCAALabor$ = of(true);
        const isAtLogonCheck = false;

        actions$ = of(new AuthenticateMcaaToken(mcaaAuthDetails, isAtLogonCheck, undefined));
        const emissions = [];
        const authEffects = TestBed.inject(AuthEffects);
        authEffects.authenticateMcaaToken$.subscribe(x => {
          emissions.push(x);
        });
        expect(emissions).toEqual([new FailedMcaaAuthentication()]);
      }
    );

    it('should return a SaveMcaaDetails action if a valid MCAA cookie exists and the MCAALabor feature flag is true', () => {
      const cookieService = TestBed.inject(CookieService);
      mockMcaaAuthService.isTokenValid.and.returnValue(of(true));

      const mcaaAuthDetails = {
        mcaaToken: 'PASSED',
        mcaaLinkDate: new Date('01/01/2019'),
        mcaaTokenExpired: false
      };

      cookieService.set = () => {};

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureMCAALabor$ = of(true);
      const isAtLogonCheck = false;

      actions$ = of(new AuthenticateMcaaToken(mcaaAuthDetails, isAtLogonCheck, <any>{ test: 'test' }));
      const emissions = [];
      const authEffects = TestBed.inject(AuthEffects);
      authEffects.authenticateMcaaToken$.subscribe(x => {
        emissions.push(x);
      });
      expect(emissions).toEqual([new SaveMcaaDetails(<any>mcaaAuthDetails)]);
    });
  });

  describe('navigateToCustomer$ (NavigateToCustomer action)', () => {
    it('should redirect to customers page on request trial success', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const subject: AuthEffects = TestBed.inject(AuthEffects);

      actions$ = hot('a', { a: new NavigateToCustomer() });

      expect(subject.navigateToCustomer$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['customers']);
    });
  });

  describe('loginViaTpass$ (LoginViaTpass action)', () => {
    it('should dispatch SetToken action when the LoginViaTpass action is dispatched', () => {
      const authFacade: AuthFacade = TestBed.inject(AuthFacade);
      authFacade.validAuthentication$ = of(false);

      const credServiceStub = TestBed.inject(MepCredentialService);
      spyOn(credServiceStub, 'loginAuthViaTpass').and.returnValue(of(<SessionToken>{}));

      actions$ = hot('a', { a: new LoginViaTpass(<any>{}, <any>{}) });

      const subject: AuthEffects = TestBed.inject(AuthEffects);

      expect(subject.loginViaTpass$).toBeObservable(hot('a', { a: new SetToken(<SessionToken>{}) }));
    });

    it('should dispatch LoginIsValid action when validAuthentication is true', () => {
      const authFacade: AuthFacade = TestBed.inject(AuthFacade);
      authFacade.validAuthentication$ = of(true);

      actions$ = hot('a', { a: new LoginViaTpass(<any>{}, <any>{}) });

      const subject: AuthEffects = TestBed.inject(AuthEffects);

      expect(subject.loginViaTpass$).toBeObservable(hot('a', { a: new LoginIsValid() }));
    });
  });

  describe('setToken$ (SetToken action)', () => {
    it('should dispatch an action to redirect to customer after the token has been set', () => {
      actions$ = hot('a', { a: new SetToken(<any>{}) });
      const subject: AuthEffects = TestBed.inject(AuthEffects);
      expect(subject.setToken$).toBeObservable(hot('a', { a: new NavigateToCustomer() }));
    });
  });

  describe('loginIsValid$ (LoginIsValid action)', () => {
    it('should dispatch an action to redirect to estimates if the user is authenticated', () => {
      actions$ = hot('a', { a: new LoginIsValid() });
      const subject: AuthEffects = TestBed.inject(AuthEffects);
      expect(subject.loginIsValid$).toBeObservable(hot('a', { a: new NavigateToEstimate() }));
    });
  });

  describe('navigateToEstimate$ (NavigateToEstimate action)', () => {
    it('should redirect to estimates page on request trial success', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const subject: AuthEffects = TestBed.inject(AuthEffects);

      actions$ = hot('a', { a: new NavigateToEstimate() });

      expect(subject.navigateToEstimate$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['estimates']);
    });
  });
});
