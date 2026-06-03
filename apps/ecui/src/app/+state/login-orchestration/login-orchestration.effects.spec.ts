import { signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { EstimatesFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import {
  GetSession,
  MepAuthenticateEffects,
  MepAuthenticateFacade,
  MepCredentialService,
  SessionAcquired,
  TokenParserService,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { loadScales } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { FeatureFlagsActions } from '@hcworkspace/shared/feature-flags/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { UserProfileCommands, UserProfileConfigService } from '@hcworkspace/shared/user-profile/api';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import {
  CustomerActions,
  CustomerFacade,
  LicenseActions,
  LicenseFacade,
} from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer, LicenseType } from '@hcworkspace/shared/platform/mep-license/model';
import { TermsOfServiceCommands, TermsOfServiceEvents } from '@hcworkspace/shared/platform/terms-of-service/api';
import { RequestLoadUserSettings } from '@hcworkspace/shared/platform/user-settings-data-access';
import { getBrowserCultureLang } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { EMPTY, Observable, of } from 'rxjs';
import { ROUTE_PATHS } from '../../app.constants';
import * as OrchestrationActions from '../orchestration.actions';
import { LoginOrchestrationEffects } from './login-orchestration.effects';
import { MockService } from 'ng-mocks';

describe('LoginOrchestrationEffects', () => {
  let actions$: Observable<any>;
  let isNewUserProfileFFEnabledSignal: WritableSignal<boolean>;
  let featureFlagsApiStub: FeatureFlagsApi;
  let userProfileConfigServiceStub: UserProfileConfigService;

  beforeEach(() => {
    isNewUserProfileFFEnabledSignal = signal(false);

    featureFlagsApiStub = MockService(FeatureFlagsApi);
    featureFlagsApiStub.getFlagStatus = jest.fn().mockReturnValue(isNewUserProfileFFEnabledSignal);

    userProfileConfigServiceStub = MockService(UserProfileConfigService);
    Object.defineProperty(userProfileConfigServiceStub, 'isNewUserProfileEnabled', {
      get: () => signal(true),
      configurable: true,
    });
    const router: Router = {
      navigate: () => {},
    } as any;

    const customerFacadeStub = {
      get customer$() {
        return of();
      },
    } as any;

    const authenticateFacadeStub = {
      logout: () => {},
    } as any;

    const licenseFacadeStub: LicenseFacade = <any>{
      get featureFlagData$() {
        return EMPTY;
      },
    };

    const estimatesFacadeStub: EstimatesFacade = <any>{
      clearEstimatesState() {},
    };

    const aptrinsicServiceStub = {
      aptrinsicIdentify() {},
    };

    const mepCredentialService = {
      logout: () => {},
    };
    const initialState = {
      auth: {
        token: {
          uuid: 'abc',
          email: 'email',
          name: 'name',
        },
      },
    };
    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        MepAuthenticateEffects,
        provideMockStore({ initialState }),
        { provide: Router, useFactory: () => router },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => authenticateFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: AptrinsicService, useFactory: () => aptrinsicServiceStub },
        { provide: MepCredentialService, useFactory: () => mepCredentialService },
        { provide: FeatureFlagsApi, useValue: featureFlagsApiStub },
        { provide: UserProfileConfigService, useValue: userProfileConfigServiceStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      const effects = TestBed.inject(LoginOrchestrationEffects);
      expect(effects).toBeTruthy();
    });
  });

  describe('invalidLicense$', () => {
    it('should navigate to invalid license page on no customer available action', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const subject = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: CustomerActions.NoCustomerAvailable() });

      expect(subject.invalidLicense$).toBeObservable(hot('a', { a: CustomerActions.NoCustomerAvailable() }));
      subject.invalidLicense$.subscribe(() => {});
      expect(routerSpy).toHaveBeenCalledWith([ROUTE_PATHS.INVALID_LICENSE]);
    });
  });

  describe('sameCustomerSelection$', () => {
    it('should navigate to estimates page', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const subject = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: LicenseActions.sameCustomerSelection() });

      expect(subject.sameCustomerSelection$).toBeObservable(hot('a', { a: LicenseActions.sameCustomerSelection() }));
      // Subscribe to ensure side-effect executes
      subject.sameCustomerSelection$.subscribe(() => {});
      expect(routerSpy).toHaveBeenCalledWith(['estimates']);
    });
  });

  describe('getAcceptanceTermsStatus$', () => {
    it('should dispatch getAcceptanceTermsStatus on loadLicenseSuccess action', () => {
      const customer = { accountId: '1234', licenseType: LicenseType.EmsNamed, sku: 'sku' } as any;
      const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
      spyOnProperty(customerFacade, 'customer$').and.returnValue(of(customer));

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: LicenseActions.loadLicenseSuccess({} as any) });

      expect(subject.getAcceptanceTermsStatus$).toBeObservable(
        hot('a', { a: TermsOfServiceCommands.getAcceptanceTermsStatus('sku', true) })
      );
    });
  });

  describe('customerSelection$', () => {
    it('should dispatch CustomerSelected on newCustomerSelection action', () => {
      const customer: Customer = {
        id: '123',
        name: 'foo',
        ebsAccountNumber: '',
        licenseType: LicenseType.EmsPooled,
      } as any;
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: LicenseActions.newCustomerSelection({ customer }) });

      expect(subject.customerSelection$).toBeObservable(hot('a', { a: CustomerActions.CustomerSelected({ customer }) }));
    });
  });

  describe('getSession$', () => {
    it('should dispatch GetSession on TermsOfServiceEvents.userHasAcceptedTerms action', () => {
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      actions$ = hot('a', { a: TermsOfServiceEvents.userHasAcceptedTerms() });
      expect(subject.getSession$).toBeObservable(hot('a', { a: new GetSession() }));
    });

    it('should dispatch GetSession on TermsOfServiceEvents.acceptedTermsSuccess action', () => {
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      actions$ = hot('a', { a: TermsOfServiceEvents.acceptedTermsSuccess() });
      expect(subject.getSession$).toBeObservable(hot('a', { a: new GetSession() }));
    });
  });

  describe('loadFeatureFlags$', () => {
    it(`should dispatch loadInitialFeatureFlags, and "${loadScales()}" on SessionAcquired action`, () => {
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: new SessionAcquired() });

      expect(subject.loadFeatureFlags$).toBeObservable(
        hot('(abcd)', {
          a: FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: null } as any),
          b: loadScales(),
          c: LayersActions.initializeLayersForest(),
          d: LayersActions.initializeLayerTemplatesForest(),
        })
      );
    });
  });

  describe('loadSettings$', () => {
    it('should dispatch only RequestLoadUserSettings when feature flag is disabled', () => {
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      actions$ = hot('a', { a: FeatureFlagsActions.loadInitialFeatureFlagsSuccess });
      expect(subject.loadSettings$).toBeObservable(hot('a', { a: new RequestLoadUserSettings() }));
    });

    it('should dispatch RequestLoadUserSettings and loadUserProfile when feature flag is enabled', () => {
      isNewUserProfileFFEnabledSignal.set(true);
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      actions$ = hot('a', { a: FeatureFlagsActions.loadInitialFeatureFlagsSuccess });
      expect(subject.loadSettings$).toBeObservable(
        hot('(ab)', {
          a: new RequestLoadUserSettings(),
          b: UserProfileCommands.loadUserProfile(),
        })
      );
    });
  });

  describe('dispatchGainSight$', () => {
    it('should dispatch sendGainsightInfo on loadLicenseSuccess action', () => {
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      actions$ = hot('a', { a: LicenseActions.loadLicenseSuccess({} as any) });

      expect(subject.dispatchGainSight$).toBeObservable(hot('a', { a: OrchestrationActions.sendGainsightInfo() }));
    });
  });

  describe('loadLicense$', () => {
    it('should dispatch LicenseActions.loadLicense on CustomerSelected action with getByTag payload set to true', () => {
      const customer = { accountId: '1234', licenseType: LicenseType.EmsNamed } as any;
      const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
      spyOnProperty(customerFacade, 'customer$').and.returnValue(of(customer));

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: CustomerActions.CustomerSelected(customer) });

      expect(subject.loadLicense$).toBeObservable(
        hot('a', { a: LicenseActions.loadLicense({ customerId: '1234', licenseType: LicenseType.EmsNamed }) })
      );
    });
  });

  describe('sendGainSightInfo$', () => {
    it('should setup the gain sight with customer details and set the first name and last name with values from the token', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name', jwt: 'jwt' });
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of(<any>{ productSku: 'productSku' });
      const customerFacade = TestBed.inject(CustomerFacade);
      spyOnProperty(customerFacade, 'customer$').and.returnValue(
        of(<any>{ accountId: 'accountId', accountName: 'accountName', sku: 'sku' })
      );
      const aptrinsicService = TestBed.inject(AptrinsicService);
      spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const tokenValue = {
        given_name: 'test',
        family_name: 'test2',
      };
      const tokenParserService = TestBed.inject(TokenParserService);
      spyOn(tokenParserService, 'decodeJwtClaims').and.returnValue(tokenValue);

      actions$ = hot('a', { a: OrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          jasmine.objectContaining({
            firstName: 'test',
            lastName: 'test2',
            id: 'uuid',
            email: 'email',
            subscriptionId: 'productSku',
            estimationconstructSku: 'productSku',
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

    it(`should setup the gain sight with customer details and set the first name and last name with null since the
      token claims family_name and given_name are null`, () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name', jwt: 'jwt' });
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of(<any>{ productSku: 'productSku' });
      const customerFacade = TestBed.inject(CustomerFacade);
      spyOnProperty(customerFacade, 'customer$').and.returnValue(
        of(<any>{ accountId: 'accountId', accountName: 'accountName', sku: 'sku' })
      );
      const aptrinsicService = TestBed.inject(AptrinsicService);
      spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const tokenValue = {
        family_name: null,
        given_name: null,
      };
      const tokenParserService = TestBed.inject(TokenParserService);
      spyOn(tokenParserService, 'decodeJwtClaims').and.returnValue(tokenValue);

      actions$ = hot('a', { a: OrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          jasmine.objectContaining({
            firstName: null,
            lastName: null,
            id: 'uuid',
            email: 'email',
            subscriptionId: 'productSku',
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

    it('should setup the gain sight with customer details and set the first name and last name to unknown', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name', jwt: 'jwt' });
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of(<any>{ productSku: 'productSku' });
      const customerFacade = TestBed.inject(CustomerFacade);
      spyOnProperty(customerFacade, 'customer$').and.returnValue(
        of(<any>{ accountId: 'accountId', accountName: 'accountName', sku: 'sku' })
      );
      const aptrinsicService = TestBed.inject(AptrinsicService);
      spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const tokenParserService = TestBed.inject(TokenParserService);
      spyOn(tokenParserService, 'decodeJwtClaims').and.throwError('error');

      actions$ = hot('a', { a: OrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          jasmine.objectContaining({
            firstName: 'unknown',
            lastName: 'unknown',
            id: 'uuid',
            email: 'email',
            subscriptionId: 'productSku',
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
  });
});
