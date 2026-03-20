import { TestBed } from '@angular/core/testing';
import { signal, WritableSignal } from '@angular/core';
import { Router } from '@angular/router';
import * as MepAuthenticateActions from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  MepAuthenticateFacade,
  SessionToken,
  SetToken,
  TokenParserService,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MepFeatureService } from '@hcworkspace/shared/feature-flags/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { CustomerActions, LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer, TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { TermsOfServiceEvents } from '@hcworkspace/shared/platform/terms-of-service/api';
import { UserProfileCommands, UserProfileConfigService } from '@hcworkspace/shared/user-profile/api';
import { getBrowserCultureLang } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import * as LoginOrchestrationActions from './login-orchestration.actions';
import { LoginOrchestrationEffects } from './login-orchestration.effects';
import { MockService } from 'ng-mocks';

describe('LoginOrchestrationEffects', () => {
  let actions$;
  let isNewUserProfileFFEnabledSignal: WritableSignal<boolean>;
  let isNewUserProfileEnabledSignal: WritableSignal<boolean>;
  let featureFlagsApi: FeatureFlagsApi;
  let userProfileConfigService: UserProfileConfigService;

  beforeEach(() => {
    isNewUserProfileFFEnabledSignal = signal(true);
    isNewUserProfileEnabledSignal = signal(true);

    const router: Router = {
      navigate: () => {},
    } as any;

    const aptrinsicServiceStub = {
      aptrinsicIdentify: () => {},
    };
    const stateServiceStub = {
      get applicationSettings$() {
        return of();
      },
      get customer$() {
        return of();
      },
      get license$() {
        return of();
      },
      get subscriptionIdSKU$() {
        return of();
      },
    } as StateService;

    const tokenParserService = {
      decodeJwtClaims: () => {},
    };

    const mepFeatureServiceStub = {
      isAvailableFeatureFlag: () => {},
    };

    featureFlagsApi = MockService(FeatureFlagsApi);
    featureFlagsApi.getFlagStatus = jest.fn().mockReturnValue(isNewUserProfileFFEnabledSignal);
    featureFlagsApi.flagsByGroupLoaded$ = of(true);

    userProfileConfigService = MockService(UserProfileConfigService);
    Object.defineProperty(userProfileConfigService, 'isNewUserProfileEnabled', {
      get: () => isNewUserProfileEnabledSignal,
      configurable: true,
    });

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: AptrinsicService, useFactory: () => aptrinsicServiceStub },
        { provide: TokenParserService, useFactory: () => tokenParserService },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: MepAuthenticateFacade, useValue: {} as any },
        { provide: MepFeatureService, useFactory: () => mepFeatureServiceStub },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: UserProfileConfigService, useValue: userProfileConfigService },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(LoginOrchestrationEffects);

    expect(effects).toBeTruthy();
  });

  it('should dispatch a ClearCustomerState and ClearLicenseState action after the token has been set', () => {
    actions$ = hot('a', {
      a: new SetToken({
        uuid: '',
        expires: '',
        accessToken: '',
        name: '',
        email: '',
        roles: [],
        jwt: '',
      } as SessionToken),
    });
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    expect(subject.setToken$).toBeObservable(
      hot('(ab)', { a: CustomerActions.ClearCustomerState(), b: LicenseActions.clearLicenseState() })
    );
  });

  describe('loadProfileAfterAuthentication$', () => {
    describe('when both feature flag and config are enabled', () => {
      it('should dispatch loadUserProfile action after SetToken', () => {
        actions$ = hot('a', {
          a: new SetToken({
            uuid: '',
            expires: '',
            accessToken: '',
            name: '',
            email: '',
            roles: [],
            jwt: '',
          } as SessionToken),
        });
        const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
        expect(subject.loadProfileAfterAuthentication$).toBeObservable(
          hot('a', { a: UserProfileCommands.loadUserProfile() })
        );
      });

      it('should dispatch loadUserProfile action after SessionAcquired', () => {
        actions$ = hot('a', { a: { type: MepAuthenticateActions.MepAuthenticateActionTypes.SessionAcquired } });
        const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
        expect(subject.loadProfileAfterAuthentication$).toBeObservable(
          hot('a', { a: UserProfileCommands.loadUserProfile() })
        );
      });

      it('should dispatch loadUserProfile action after AuthenticatedLogin', () => {
        actions$ = hot('a', {
          a: {
            type: MepAuthenticateActions.MepAuthenticateActionTypes.AuthenticatedLogin,
            payload: {
              uuid: '',
              expires: '',
              accessToken: '',
              name: '',
              email: '',
              roles: [],
              jwt: '',
            } as SessionToken,
          },
        });
        const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
        expect(subject.loadProfileAfterAuthentication$).toBeObservable(
          hot('a', { a: UserProfileCommands.loadUserProfile() })
        );
      });
    });

    describe('when shouldLoadUserProfile is false', () => {
      const authActions = [
        {
          label: 'SetToken',
          action: () =>
            new SetToken({
              uuid: '',
              expires: '',
              accessToken: '',
              name: '',
              email: '',
              roles: [],
              jwt: '',
            } as SessionToken),
        },
        {
          label: 'SessionAcquired',
          action: () => ({ type: MepAuthenticateActions.MepAuthenticateActionTypes.SessionAcquired }),
        },
        {
          label: 'AuthenticatedLogin',
          action: () => ({
            type: MepAuthenticateActions.MepAuthenticateActionTypes.AuthenticatedLogin,
            payload: {
              uuid: '',
              expires: '',
              accessToken: '',
              name: '',
              email: '',
              roles: [],
              jwt: '',
            } as SessionToken,
          }),
        },
      ];

      authActions.forEach(({ label, action }) => {
        it(`should not dispatch loadUserProfile on ${label} when feature flag is disabled`, () => {
          isNewUserProfileFFEnabledSignal.set(false);
          actions$ = hot('a', { a: action() });
          const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
          expect(subject.loadProfileAfterAuthentication$).toBeObservable(hot('-'));
        });

        it(`should not dispatch loadUserProfile on ${label} when config signal is disabled`, () => {
          isNewUserProfileEnabledSignal.set(false);
          actions$ = hot('a', { a: action() });
          const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
          expect(subject.loadProfileAfterAuthentication$).toBeObservable(hot('-'));
        });

        it(`should not dispatch loadUserProfile on ${label} when both are disabled`, () => {
          isNewUserProfileFFEnabledSignal.set(false);
          isNewUserProfileEnabledSignal.set(false);
          actions$ = hot('a', { a: action() });
          const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
          expect(subject.loadProfileAfterAuthentication$).toBeObservable(hot('-'));
        });
      });
    });

    describe('when flagsByGroupLoaded$ has not emitted true yet', () => {
      it('should not dispatch loadUserProfile when flagsByGroupLoaded$ emits only false', () => {
        featureFlagsApi.flagsByGroupLoaded$ = hot('a', { a: false });
        actions$ = hot('a', {
          a: new SetToken({
            uuid: '',
            expires: '',
            accessToken: '',
            name: '',
            email: '',
            roles: [],
            jwt: '',
          } as SessionToken),
        });
        const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
        expect(subject.loadProfileAfterAuthentication$).toBeObservable(hot('-'));
      });

      it('should dispatch loadUserProfile once flagsByGroupLoaded$ emits true', () => {
        featureFlagsApi.flagsByGroupLoaded$ = hot('--b', { b: true });
        actions$ = hot('a', {
          a: new SetToken({
            uuid: '',
            expires: '',
            accessToken: '',
            name: '',
            email: '',
            roles: [],
            jwt: '',
          } as SessionToken),
        });
        const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
        expect(subject.loadProfileAfterAuthentication$).toBeObservable(
          hot('--b', { b: UserProfileCommands.loadUserProfile() })
        );
      });

      it('should not dispatch loadUserProfile when flagsByGroupLoaded$ emits true but shouldLoadUserProfile is false', () => {
        isNewUserProfileFFEnabledSignal.set(false);
        featureFlagsApi.flagsByGroupLoaded$ = hot('--b', { b: true });
        actions$ = hot('a', {
          a: new SetToken({
            uuid: '',
            expires: '',
            accessToken: '',
            name: '',
            email: '',
            roles: [],
            jwt: '',
          } as SessionToken),
        });
        const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
        expect(subject.loadProfileAfterAuthentication$).toBeObservable(hot('-'));
      });
    });
  });

  it('should dispatch a checkFlagAvailability action after the customer state has been cleared', () => {
    actions$ = hot('a', { a: CustomerActions.ClearCustomerState() });
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    const mepFeatureService = TestBed.inject(MepFeatureService);
    jest.spyOn(mepFeatureService, 'isAvailableFeatureFlag').mockReturnValue(of(true));

    expect(subject.clearCustomerState$).toBeObservable(hot('a', { a: LicenseActions.checkFlagAvailability() }));
  });

  it('should dispatch a checkFlagAvailabilitySuccess action after the checkFlagAvailability action', () => {
    actions$ = hot('a', { a: LicenseActions.checkFlagAvailability() });
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    const mepFeatureService = TestBed.inject(MepFeatureService);
    jest.spyOn(mepFeatureService, 'isAvailableFeatureFlag').mockReturnValue(of(true));

    expect(subject.checkFlagAvailability$).toBeObservable(
      hot('a', { a: LicenseActions.checkFlagAvailabilitySuccess({ isAvailable: true }) })
    );

    expect(mepFeatureService.isAvailableFeatureFlag).toHaveBeenCalledWith('TruEst_DEV_EMSv4');
  });

  it('should dispatch a NavigateToCustomer action after the flag availability was checked successfully', () => {
    actions$ = hot('a', { a: LicenseActions.checkFlagAvailabilitySuccess({ isAvailable: true }) });
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    expect(subject.checkFlagAvailabilitySuccess$).toBeObservable(
      hot('a', { a: LoginOrchestrationActions.navigateToCustomers() })
    );
  });

  describe('navigateToCustomer$', () => {
    it('should navigate to customers page', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      const subject = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: LoginOrchestrationActions.navigateToCustomers() });

      expect(subject.navigateToCustomers$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['customers']);
    });
  });

  it('should redirect to eula page on userNeedsToAcceptTerms event', () => {
    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: TermsOfServiceEvents.userNeedsToAcceptTerms() });

    expect(subject.navigateEulaPage$).toBeObservable(actions$);
    expect(routerSpy).toHaveBeenCalledWith(['eula']);
  });

  describe('sendGainSightInfo', () => {
    it(`should setup the Gainsight  with customer details and set the first name and last name with values from the token
    nd set isElectricalUser and isMechanicalUser to true`, () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of({ uuid: 'uuid', email: 'email', name: 'name', jwt: 'jwtToken' } as any);

      const customer = { accountId: 'accountId', accountName: 'accountName', sku: 'sku' } as any;
      const stateService: StateService = TestBed.inject(StateService);
      jest.spyOn(stateService, 'customer$', 'get').mockReturnValue(of(customer));
      jest.spyOn(stateService, 'applicationSettings$', 'get').mockReturnValue(of({ region: 'region' } as any));
      jest.spyOn(stateService, 'license$', 'get').mockReturnValue(of({ productSku: 'productSku' } as any));
      const aptrinsicService = TestBed.inject(AptrinsicService);
      jest.spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const tokenValue = {
        given_name: 'test',
        family_name: 'test2',
      };
      const tokenParserService = TestBed.inject(TokenParserService);
      jest.spyOn(tokenParserService, 'decodeJwtClaims').mockReturnValue(tokenValue);

      actions$ = hot('a', { a: LoginOrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          jasmine.objectContaining({
            firstName: 'test',
            lastName: 'test2',
            id: 'uuid',
            email: 'email',
            RegionNameCustom: 'region',
            isElectricalUser: true,
            isMechanicalUser: true,
            BrowserLanguage: getBrowserCultureLang(),
          }),
          jasmine.objectContaining({
            id: 'accountId',
            name: 'accountName',
            Program: 'sku',
          })
        );
        getTestScheduler().flush();
      });
    });

    it(`should setup the Gainsight  with customer details and set the first name and last name with null if token claims
      family_name and given_name are null and set isElectricalUser to true and isMechanicalUser to true`, () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of({ uuid: 'uuid', email: 'email', name: 'name', jwt: 'jwtToken' } as any);

      const customer = { accountId: 'accountId', accountName: 'accountName', sku: 'sku' } as any;
      const stateService: StateService = TestBed.inject(StateService);
      jest.spyOn(stateService, 'customer$', 'get').mockReturnValue(of(customer));
      jest.spyOn(stateService, 'applicationSettings$', 'get').mockReturnValue(of({ region: 'region' } as any));
      jest.spyOn(stateService, 'license$', 'get').mockReturnValue(of(null));
      jest.spyOn(stateService, 'subscriptionIdSKU$', 'get').mockReturnValue(of('estimationmepSku'));

      const aptrinsicService = TestBed.inject(AptrinsicService);
      jest.spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const tokenValue = {
        family_name: null,
        given_name: null,
      };
      const tokenParserService = TestBed.inject(TokenParserService);
      jest.spyOn(tokenParserService, 'decodeJwtClaims').mockReturnValue(tokenValue);

      actions$ = hot('a', { a: LoginOrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          jasmine.objectContaining({
            firstName: null,
            lastName: null,
            id: 'uuid',
            email: 'email',
            RegionNameCustom: 'region',
            isElectricalUser: true,
            isMechanicalUser: true,
            BrowserLanguage: getBrowserCultureLang(),
          }),
          jasmine.objectContaining({
            id: 'accountId',
            name: 'accountName',
            Program: 'sku',
          })
        );
        getTestScheduler().flush();
      });
    });

    it(`should setup the Gainsight  with customer details and set the first name and last name to unknown
      and set isElectricalUser to true and isMechanicalUser to true`, () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of({ uuid: 'uuid', email: 'email', name: 'name' } as any);

      const customer = { accountId: 'accountId', accountName: 'accountName', sku: 'sku' } as any;
      const stateService: StateService = TestBed.inject(StateService);
      jest.spyOn(stateService, 'customer$', 'get').mockReturnValue(of(customer));
      jest.spyOn(stateService, 'applicationSettings$', 'get').mockReturnValue(of({ region: 'region' } as any));
      jest.spyOn(stateService, 'license$', 'get').mockReturnValue(of({ sku: 'productSku' } as any));
      jest.spyOn(stateService, 'subscriptionIdSKU$', 'get').mockReturnValue(of('estimationmepSku '));
      const aptrinsicService = TestBed.inject(AptrinsicService);
      jest.spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const tokenParserService = TestBed.inject(TokenParserService);
      jest.spyOn(tokenParserService, 'decodeJwtClaims').mockImplementation(() => {
        throw new Error('Error');
      });

      actions$ = hot('a', { a: LoginOrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          jasmine.objectContaining({
            firstName: 'unknown',
            lastName: 'unknown',
            id: 'uuid',
            email: 'email',
            RegionNameCustom: 'region',
            isElectricalUser: true,
            isMechanicalUser: true,
            BrowserLanguage: getBrowserCultureLang(),
          }),
          jasmine.objectContaining({
            id: 'accountId',
            name: 'accountName',
            Program: 'sku',
          })
        );
        getTestScheduler().flush();
      });
    });

    it(`should setup the Gainsight with customer details and set estimationmepSku with productSku value when subscriptionIdSKU$ is set with estimationmepSku`, () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of({
        uuid: 'uuid',
        email: 'email',
        name: 'name',
      } as MepAuthenticateActions.SessionToken);

      const customer = { accountId: 'accountId', accountName: 'accountName', sku: 'sku' } as Customer;
      const stateService: StateService = TestBed.inject(StateService);
      jest.spyOn(stateService, 'customer$', 'get').mockReturnValue(of(customer));
      const appSettings = {
        region: 'US',
      } as ApplicationSettings;
      jest.spyOn(stateService, 'applicationSettings$', 'get').mockReturnValue(of(appSettings));
      jest.spyOn(stateService, 'license$', 'get').mockReturnValue(of({ productSku: 'productSku' } as TrimbleLicense));
      jest.spyOn(stateService, 'subscriptionIdSKU$', 'get').mockReturnValue(of('estimationmepSku'));
      const aptrinsicService = TestBed.inject(AptrinsicService);
      jest.spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const tokenValue = {
        given_name: 'test',
        family_name: 'test2',
      };
      const tokenParserService = TestBed.inject(TokenParserService);
      jest.spyOn(tokenParserService, 'decodeJwtClaims').mockReturnValue(tokenValue);

      actions$ = hot('a', { a: LoginOrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          jasmine.objectContaining({
            firstName: 'test',
            lastName: 'test2',
            id: 'uuid',
            email: 'email',
            RegionNameCustom: 'US',
            isElectricalUser: true,
            isMechanicalUser: true,
            BrowserLanguage: getBrowserCultureLang(),
            estimationmepSku: 'productSku',
          }),
          jasmine.objectContaining({
            id: 'accountId',
            name: 'accountName',
            Program: 'sku',
          })
        );
        getTestScheduler().flush();
      });
    });
  });

  describe('logoutWhenLicenseRenewFailed$', () => {
    it('should logout the user when maximun number of allowed renewal of pooled license occurs', () => {
      const authenticateFacade: MepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      authenticateFacade.sessionToken$ = of({ uuid: 'uuid' } as any);

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: LicenseActions.renewLicenseFailureCausedByInactivity() });

      expect(subject.logoutWhenLicenseRenewFailed$).toBeObservable(
        hot('a', { a: new MepAuthenticateActions.Logout() })
      );
    });

    it('should logout the user when the renewal of pooled license failed', () => {
      const authenticateFacade: MepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      authenticateFacade.sessionToken$ = of({ uuid: 'uuid' } as any);
      const error = 'failure';
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: LicenseActions.renewLicenseFailure({ error }) });

      expect(subject.logoutWhenLicenseRenewFailed$).toBeObservable(
        hot('a', { a: new MepAuthenticateActions.Logout() })
      );
    });
  });

  describe('deleteLicense$', () => {
    it('should deleteLicense on MepAuthenticateActionTypes.DeleteLicense action type', () => {
      const stateService: StateService = TestBed.inject(StateService);
      jest.spyOn(stateService, 'license$', 'get').mockReturnValue(of({ id: 'id' } as any));

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: new MepAuthenticateActions.DeleteLicense() });

      expect(subject.deleteLicense$).toBeObservable(hot('a', { a: LicenseActions.deleteLicense({ licenseId: 'id' }) }));
    });
  });
});
