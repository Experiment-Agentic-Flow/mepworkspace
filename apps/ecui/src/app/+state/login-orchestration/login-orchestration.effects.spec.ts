import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { EstimatesFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import {
  AuthenticatedLogin,
  GetSession,
  MepAuthenticateEffects,
  MepAuthenticateFacade,
  MepCredentialService,
  SessionAcquired,
  TokenParserService,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import * as ApplicationSettingsActions from '@hcworkspace/shared/application-settings/data-access';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { loadScales } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { FeatureFlagsActions } from '@hcworkspace/shared/feature-flags/data-access';
import { UserProfileCommands } from '@hcworkspace/shared/user-profile/api';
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
import { hot, Scheduler } from 'jest-marbles';
import { EMPTY, Observable, of } from 'rxjs';
import { ROUTE_PATHS } from '../../app.constants';
import * as OrchestrationActions from '../orchestration.actions';
import { LoginOrchestrationEffects } from './login-orchestration.effects';

describe('LoginOrchestrationEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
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
    const applicationSettingsFacadeStub: Pick<ApplicationSettingsFacade, 'applicationSettings$'> = {
      applicationSettings$: EMPTY,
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
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub },
        { provide: AptrinsicService, useFactory: () => aptrinsicServiceStub },
        { provide: MepCredentialService, useFactory: () => mepCredentialService },
        provideMockActions(() => actions$),
      ],
    });
  });

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      const effects = TestBed.inject(LoginOrchestrationEffects);
      expect(effects).toBeTruthy();
    });
  });

  describe('invalidLicense$', () => {
    it('should navigate to invalid license page on no customer available action', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      const subject = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: CustomerActions.NoCustomerAvailable() });

      expect(subject.invalidLicense$).toBeObservable(hot('a', { a: CustomerActions.NoCustomerAvailable() }));
      subject.invalidLicense$.subscribe(() => {});
      Scheduler.get().flush();
      expect(routerSpy).toHaveBeenCalledWith([ROUTE_PATHS.INVALID_LICENSE]);
    });
  });

  describe('userAccessError$', () => {
    it.each([
      LicenseActions.loadLicenseFailure({ error: 'license' }),
      CustomerActions.LoadCustomersToSelectFailure({ error: 'customers' }),
    ])('should navigate to the API error page for %p', (failureAction) => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      const subject = TestBed.inject(LoginOrchestrationEffects);
      actions$ = hot('a', { a: failureAction });

      subject.userAccessError$.subscribe();
      Scheduler.get().flush();
      expect(routerSpy).toHaveBeenCalledWith([ROUTE_PATHS.API_ERROR]);
    });
  });

  describe('sameCustomerSelection$', () => {
    it('should navigate to estimates page when sameCustomerSelection action is dispatched', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      const subject = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: LicenseActions.sameCustomerSelection() });

      expect(subject.sameCustomerSelection$).toBeObservable(hot('a', { a: LicenseActions.sameCustomerSelection() }));
      subject.sameCustomerSelection$.subscribe(() => {});
      Scheduler.get().flush();
      expect(routerSpy).toHaveBeenCalledWith([ROUTE_PATHS.ESTIMATES]);
    });
  });

  describe('getAcceptanceTermsStatus$', () => {
    it('should dispatch getAcceptanceTermsStatus on loadLicenseSuccess action', () => {
      const customer = { accountId: '1234', licenseType: LicenseType.EmsNamed, sku: 'sku' } as any;
      const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
      jest.spyOn(customerFacade, 'customer$', 'get').mockReturnValue(of(customer));

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: LicenseActions.loadLicenseSuccess({} as any) });

      expect(subject.getAcceptanceTermsStatus$).toBeObservable(
        hot('a', { a: TermsOfServiceCommands.getAcceptanceTermsStatus('sku', true) })
      );
    });
  });

  describe('clearApplicationSettings$', () => {
    it('should clear application settings when the license loads', () => {
      const subject = TestBed.inject(LoginOrchestrationEffects);
      actions$ = hot('a', { a: LicenseActions.loadLicenseSuccess({} as any) });

      expect(subject.clearApplicationSettings$).toBeObservable(
        hot('a', { a: ApplicationSettingsActions.clearApplicationSettings() })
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

      expect(subject.customerSelection$).toBeObservable(
        hot('a', { a: CustomerActions.CustomerSelected({ customer }) })
      );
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
        hot('(abc)', {
          a: FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: null } as any),
          b: loadScales(),
          c: LayersActions.initializeLayerTemplatesForest(),
        })
      );
    });
  });

  describe('loadProfileAfterAuthentication$', () => {
    it('should dispatch loadUserProfile on AuthenticatedLogin action', () => {
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: new AuthenticatedLogin({} as any) });

      expect(subject.loadProfileAfterAuthentication$).toBeObservable(
        hot('a', { a: UserProfileCommands.loadUserProfile() })
      );
    });
  });

  describe('loadSettings$', () => {
    it('should dispatch RequestLoadUserSettings', () => {
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      actions$ = hot('a', { a: FeatureFlagsActions.loadInitialFeatureFlagsSuccess });
      expect(subject.loadSettings$).toBeObservable(
        hot('a', {
          a: new RequestLoadUserSettings(),
        })
      );
    });
  });

  describe('loadApplicationSettings$', () => {
    it('should dispatch loadApplicationSettings on loadInitialFeatureFlagsSuccess', () => {
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      actions$ = hot('a', { a: FeatureFlagsActions.loadInitialFeatureFlagsSuccess });
      expect(subject.loadApplicationSettings$).toBeObservable(
        hot('a', {
          a: ApplicationSettingsActions.loadApplicationSettings(),
        })
      );
    });
  });

  describe('selectRegion$', () => {
    it('should navigate to the region page on selectRegionForApplicationSettings', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', {
        a: ApplicationSettingsActions.selectRegionForApplicationSettings({ applicationSettings: {} as any }),
      });

      subject.selectRegion$.subscribe();
      Scheduler.get().flush();
      expect(routerSpy).toHaveBeenCalledWith([ROUTE_PATHS.REGION]);
    });
  });

  describe('applicationSettingsError$', () => {
    it.each([
      FeatureFlagsActions.loadFeatureFlagsFailure({ error: new Error('feature flags') }),
      ApplicationSettingsActions.loadApplicationSettingsFailure({ error: new Error('load settings') }),
      ApplicationSettingsActions.applicationSettingsFailure({ error: new Error('save settings') }),
    ])('should clear pending state and navigate to the API error page for %p', (failureAction) => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      const subject = TestBed.inject(LoginOrchestrationEffects);
      actions$ = hot('a', { a: failureAction });

      expect(subject.applicationSettingsError$).toBeObservable(
        hot('a', {
          a: ApplicationSettingsActions.updateApplicationSettingsLoading({ isApplicationSettingsPending: false }),
        })
      );
      subject.applicationSettingsError$.subscribe();
      Scheduler.get().flush();
      expect(routerSpy).toHaveBeenCalledWith([ROUTE_PATHS.API_ERROR]);
    });
  });

  describe('loadLicense$', () => {
    it('should dispatch LicenseActions.loadLicense on CustomerSelected action with getByTag payload set to true and clear estimates state', () => {
      const customer = { accountId: '1234', licenseType: LicenseType.EmsNamed } as any;
      const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
      jest.spyOn(customerFacade, 'customer$', 'get').mockReturnValue(of(customer));

      const estimatesFacade = TestBed.inject(EstimatesFacade);
      jest.spyOn(estimatesFacade, 'clearEstimatesState');

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: CustomerActions.CustomerSelected(customer) });

      expect(subject.loadLicense$).toBeObservable(
        hot('a', { a: LicenseActions.loadLicense({ customerId: '1234', licenseType: LicenseType.EmsNamed }) })
      );
      Scheduler.get().flush();
      expect(estimatesFacade.clearEstimatesState).toHaveBeenCalledTimes(1);
    });
  });

  describe('sendGainSightInfo$', () => {
    it('should call aptrinsicIdentify with first name and last name from decoded JWT token claims', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name', jwt: 'jwt' });
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of(<any>{ productSku: 'productSku' });
      const customerFacade = TestBed.inject(CustomerFacade);
      jest
        .spyOn(customerFacade, 'customer$', 'get')
        .mockReturnValue(of(<any>{ accountId: 'accountId', accountName: 'accountName', sku: 'sku' }));
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = of(<any>{ region: 'CA' });
      const aptrinsicService = TestBed.inject(AptrinsicService);
      jest.spyOn(aptrinsicService, 'aptrinsicIdentify');
      const tokenParserService = TestBed.inject(TokenParserService);
      jest.spyOn(tokenParserService, 'decodeJwtClaims').mockReturnValue({ given_name: 'test', family_name: 'test2' });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: OrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe();
      Scheduler.get().flush();

      expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
        expect.objectContaining({
          firstName: 'test',
          lastName: 'test2',
          id: 'uuid',
          email: 'email',
          subscriptionId: 'productSku',
          estimationconstructSku: 'productSku',
          RegionNameCustom: 'CA',
          BrowserLanguage: getBrowserCultureLang(),
        }),
        expect.objectContaining({
          id: 'accountId',
          name: 'accountName',
          Program: 'sku',
        })
      );
      expect(tokenParserService.decodeJwtClaims).toHaveBeenCalledWith('jwt');
    });

    it('should call aptrinsicIdentify with null first name and last name when token claims are null', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name', jwt: 'jwt' });
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of(<any>{ productSku: 'productSku' });
      const customerFacade = TestBed.inject(CustomerFacade);
      jest
        .spyOn(customerFacade, 'customer$', 'get')
        .mockReturnValue(of(<any>{ accountId: 'accountId', accountName: 'accountName', sku: 'sku' }));
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = of(<any>{ region: 'US' });
      const aptrinsicService = TestBed.inject(AptrinsicService);
      jest.spyOn(aptrinsicService, 'aptrinsicIdentify');
      const tokenParserService = TestBed.inject(TokenParserService);
      jest.spyOn(tokenParserService, 'decodeJwtClaims').mockReturnValue({ family_name: null, given_name: null });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: OrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe();
      Scheduler.get().flush();

      expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
        expect.objectContaining({
          firstName: null,
          lastName: null,
          id: 'uuid',
          email: 'email',
          subscriptionId: 'productSku',
          RegionNameCustom: 'US',
          BrowserLanguage: getBrowserCultureLang(),
        }),
        expect.objectContaining({
          id: 'accountId',
          name: 'accountName',
          Program: 'sku',
        })
      );
    });

    it('should call aptrinsicIdentify with "unknown" first name and last name when JWT decoding throws an error', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name', jwt: 'jwt' });
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of(<any>{ productSku: 'productSku' });
      const customerFacade = TestBed.inject(CustomerFacade);
      jest
        .spyOn(customerFacade, 'customer$', 'get')
        .mockReturnValue(of(<any>{ accountId: 'accountId', accountName: 'accountName', sku: 'sku' }));
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = of(<any>{ region: 'CA' });
      const aptrinsicService = TestBed.inject(AptrinsicService);
      jest.spyOn(aptrinsicService, 'aptrinsicIdentify');
      const tokenParserService = TestBed.inject(TokenParserService);
      jest.spyOn(tokenParserService, 'decodeJwtClaims').mockImplementation(() => {
        throw new Error('error');
      });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: OrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe();
      Scheduler.get().flush();

      expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
        expect.objectContaining({
          firstName: 'unknown',
          lastName: 'unknown',
          id: 'uuid',
          email: 'email',
          subscriptionId: 'productSku',
          RegionNameCustom: 'CA',
          BrowserLanguage: getBrowserCultureLang(),
        }),
        expect.objectContaining({
          id: 'accountId',
          name: 'accountName',
          Program: 'sku',
        })
      );
    });
  });
});
