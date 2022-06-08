import { getBrowserCultureLang } from '@ngneat/transloco';
import { Router } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, Observable, of, ReplaySubject } from 'rxjs';
import { getTestScheduler, hot } from 'jasmine-marbles';
import * as LicenseActionTypes from '@hcworkspace/shared/mep-license-v3/data-access';
import { CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { Customer, LicenseType } from '@hcworkspace/shared/mep-license-v3/model';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import {
  GetSession,
  SessionAcquired,
  SessionToken,
  SetToken,
  AuthenticatedLogin,
  TokenRefreshSuccess,
  MepAuthenticateFacade,
  TokenParserService
} from '@hcworkspace/shared/mep-authenticate/data-access';

import { LoginOrchestrationEffects } from './login-orchestration.effects';
import * as TermsActions from '@hcworkspace/shared/terms-of-service/data-access';
import * as FeatureFlagsData from '@hcworkspace/shared/feature-flags/model';
import * as LoginOrchestrationActions from '@hcworkspace/shared/login-orchestration/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';

describe('LoginOrchestrationEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const router: Router = <any>{
      navigate() { },
    };
    const appSettingsFacadeStub: ApplicationSettingsFacade = <any>{
      companySettings$: of(),
    };

    const aptrinsicServiceStub = {
      aptrinsicIdentify() {},
    };

    const customerFacadeStub = {
      get sku$() {
        return '';
      },
      get customer$() {
        return of();
      },

    } as any;

    const authenticateFacadeStub = {
      logout: () => { },
    } as any;


	 const tokenParserService = {
    decodeJwtClaims() {},
  }

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => authenticateFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: AptrinsicService, useFactory: () => aptrinsicServiceStub },
        { provide: TokenParserService, useFactory: () => tokenParserService },

        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(LoginOrchestrationEffects);
    expect(effects).toBeTruthy();
  });

  describe('sameCustomerSelection$', () => {
    it('should navigate to assemblies page', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const subject = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: LicenseActionTypes.sameCustomerSelection() });

      expect(subject.sameCustomerSelection$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['assemblies']);
    });
  });

  it('should dispatch CheckoutLicense on TermsActions.userHasAcceptedTerms action', () => {
    const customer = { id: '1234' } as any;
    const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
    spyOnProperty(customerFacade, 'customer$').and.returnValue(of(customer));

    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: TermsActions.userHasAcceptedTerms() });

    expect(subject.loadLicense$).toBeObservable(
      hot('a', { a: LicenseActionTypes.loadLicense({ customerId: customer.id, licenseType: customer.licenseType }) })
    );
  });


  it('should dispatch CustomerSelected on newCustomerSelection action', () => {
    const customer: Customer = {
      id: '123',
      name: 'foo',
      ebsAccountNumber: '',
      licenseType: LicenseType.EmsPooled,
    } as Customer;
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: LicenseActionTypes.newCustomerSelection({ customer }) });

    expect(subject.customerSelection$).toBeObservable(
      hot('a', { a: LicenseActionTypes.CustomerSelected({ customer }) })
    );
  });

  it('should dispatch clearApplicationSettings on loadLicenseSuccess action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: LicenseActionTypes.loadLicenseSuccess({} as any) });

    expect(subject.clearApplicationSettings$).toBeObservable(
      hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() })
    );
  });

  it('should dispatch GetSession on clearApplicationSettings action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() });

    expect(subject.checkSessionAcquired$).toBeObservable(hot('a', { a: new GetSession() }));
  });

  it('should dispatch loadApplicationSettings on loadInitialFeatureFlagsSuccess action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    actions$ = hot('a', { a: LicenseActionTypes.loadInitialFeatureFlagsSuccess({ flags: {} as any }) });
    expect(subject.loadSettings$).toBeObservable(
      hot('a', {
        a: ApplicationSettingsActionTypes.loadApplicationSettings(),
      })
    );
  });

  it('should redirect to region page on selectRegionForApplicationSettings action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: ApplicationSettingsActionTypes.selectRegionForApplicationSettings() });

    expect(subject.selectRegion$).toBeObservable(actions$);
    expect(routerSpy).toHaveBeenCalledWith(['region']);
  });

  it('should dispatch updateApplicationSettingsLoading and loadFeatureFlagsByGroup on saveApplicationSettingsSuccess action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    const payload = {
      region: 'UK',
    };
    actions$ = hot('a', {
      a: ApplicationSettingsActionTypes.saveApplicationSettingsSuccess({ applicationSettings: payload } as any),
    });

    expect(subject.fetchFlagsByRegion$).toBeObservable(
      hot('(ab)', {
        a: LicenseActionTypes.loadFeatureFlagsByGroup({ region: 'UK' }),
        b: ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
      })
    );
    expect(routerSpy).toHaveBeenCalledWith(['assemblies']);
  });

  it('should dispatch loadInitialFeatureFlags on SessionAcquired action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new SessionAcquired() });

    expect(subject.loadFeatureFlags$).toBeObservable(hot('a', { a: LicenseActionTypes.loadInitialFeatureFlags() }));
  });

  it('should dispatch loadApplicationSettings on loadInitialFeatureFlagsSuccess action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    const payload = FeatureFlagsData.initialFeatureData;

    actions$ = hot('a', { a: LicenseActionTypes.loadInitialFeatureFlagsSuccess({} as any) });

    expect(subject.loadSettings$).toBeObservable(
      hot('a', { a: ApplicationSettingsActionTypes.loadApplicationSettings() })
    );
  });

  it('should dispatch TermsActions.getAcceptanceTermsStatus on CustomerSelected action with getByTag payload set to true', () => {
    const customer = { id: '1234', sku: 'sku22' } as any;
    const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
    spyOnProperty(customerFacade, 'customer$').and.returnValue(of(customer));

    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: LicenseActionTypes.CustomerSelected(customer) });

    expect(subject.getAcceptanceTermsStatus$).toBeObservable(
      hot('a', { a: TermsActions.getAcceptanceTermsStatus('sku22', true) })
    );
  });

  describe('assetManagerConfiguration', () => {
    it('should dispatch AssembliesActions.setAssetManager on SetToken action when token is set up', () => {
      const actionsSource$ = new ReplaySubject(1);
      actionsSource$.next(
        new SetToken({
          uuid: '',
          expires: '',
          accessToken: 'access-token',
          idToken: 'id-token',
          name: 'name',
          email: 'email',
          roles: [],
          jwt: ''
        })
      );

      actions$ = actionsSource$.asObservable();

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const expected = {
        accessToken: "access-token",
        idToken: "id-token",
        type: "[Assemblies] SetAssetManager",
      }
      const results = [];
      subject.configureAssetManager$.subscribe((action) => results.push(action));
      expect(results[0]).toEqual(expected);
    });

    it('should dispatch AssembliesActions.setAssetManager on AuthenticatedLogin action when token is set up', () => {
      const actionsSource$ = new ReplaySubject(1);
      actionsSource$.next(
        new AuthenticatedLogin({
          uuid: '',
          expires: '',
          accessToken: 'access-token',
          idToken: 'id-token',
          name: 'name',
          email: 'email',
          roles: [],
          jwt: ''
        })
      );

      actions$ = actionsSource$.asObservable();

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const expected = {
        accessToken: "access-token",
        idToken: "id-token",
        type: "[Assemblies] SetAssetManager",
      }
      const results = [];
      subject.configureAssetManager$.subscribe((action) => results.push(action));
      expect(results[0]).toEqual(expected);
    })

    it('should dispatch AssembliesActions.setAssetManager on TokenRefreshSuccess action when token is set up', () => {
      const actionsSource$ = new ReplaySubject(1);
      actionsSource$.next(
        new TokenRefreshSuccess({
          refreshedToken: <SessionToken>{
            uuid: '',
            expires: '',
            accessToken: 'access-token',
            idToken: 'id-token',
            name: 'name',
            email: 'email',
            roles: [],
            jwt: ''
          },
          expiredToken: <SessionToken>{
            uuid: '',
            expires: '',
            accessToken: 'access-token',
            idToken: 'id-token',
            name: 'name',
            email: 'email',
            roles: [],
            jwt: ''
          },
        })
      );

      actions$ = actionsSource$.asObservable();

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const expected = {
        accessToken: "access-token",
        idToken: "id-token",
        type: "[Assemblies] SetAssetManager",
      }
      const results = [];
      subject.configureAssetManager$.subscribe((action) => results.push(action));
      expect(results[0]).toEqual(expected);
    })
  });

  it('should dispatch sendGainsightInfo on saveApplicationSettingsSuccess action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    const payload = {
      region: 'UK',
    };
    actions$ = hot('a', {
      a: ApplicationSettingsActionTypes.saveApplicationSettingsSuccess({ applicationSettings: payload } as any),
    });

    expect(subject.dispatchGainSight$).toBeObservable(
      hot('(a)', {
        a:  LoginOrchestrationActions.sendGainsightInfo(),
      })
    );

  });

  describe('sendGainSightInfo', () => {
    it('should setup the gain sight with customer details and set the first name and last name with values from the token', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name' });

      const customer = { id: 'accountId', name: 'accountName', sku: 'sku' } as any;
      const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
      spyOnProperty(customerFacade, 'customer$').and.returnValue(of(customer));

      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = of(<any>{ region: 'region', industry: 'industry' });
      const aptrinsicService = TestBed.inject(AptrinsicService);
      spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const tokenValue = {
        given_name: 'test',
        family_name: 'test2',
      };
      const tokenParserService = TestBed.inject(TokenParserService);
      spyOn(tokenParserService, 'decodeJwtClaims').and.returnValue(tokenValue);

      actions$ = hot('a', { a: LoginOrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          jasmine.objectContaining({
            firstName: 'test',
            lastName: 'test2',
            id: 'uuid',
            email: 'email',
            RegionNameCustom: 'region',
            IndustrySettingCustom: 'industry',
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

    it('should setup the gain sight with customer details and set the first name and last name with values from the token claims', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name' });

      const customer = { id: 'accountId', name: 'accountName', sku: 'sku' } as any;
      const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
      spyOnProperty(customerFacade, 'customer$').and.returnValue(of(customer));

      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = of(<any>{ region: 'region', industry: 'industry' });
      const aptrinsicService = TestBed.inject(AptrinsicService);
      spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const tokenValue = {
        family_name: null,
        given_name: null,
        'http://wso2.org/claims/firstname': 'test',
        'http://wso2.org/claims/lastname': 'test2',
      };
      const tokenParserService = TestBed.inject(TokenParserService);
      spyOn(tokenParserService, 'decodeJwtClaims').and.returnValue(tokenValue);

      actions$ = hot('a', { a: LoginOrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          jasmine.objectContaining({
            firstName: 'test',
            lastName: 'test2',
            id: 'uuid',
            email: 'email',
            RegionNameCustom: 'region',
            IndustrySettingCustom: 'industry',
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
      mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name' });
      
      const customer = { id: 'accountId', name: 'accountName', sku: 'sku' } as any;
      const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
      spyOnProperty(customerFacade, 'customer$').and.returnValue(of(customer));

      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = of(<any>{ region: 'region', industry: 'industry' });
      const aptrinsicService = TestBed.inject(AptrinsicService);
      spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const tokenParserService = TestBed.inject(TokenParserService);
      spyOn(tokenParserService, 'decodeJwtClaims').and.throwError('error');

      actions$ = hot('a', { a: LoginOrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          jasmine.objectContaining({
            firstName: 'unknown',
            lastName: 'unknown',
            id: 'uuid',
            email: 'email',
            RegionNameCustom: 'region',
            IndustrySettingCustom: 'industry',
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
