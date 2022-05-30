import { Router } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of, ReplaySubject } from 'rxjs';
import { hot } from 'jasmine-marbles';
import * as LicenseActionTypes from '@hcworkspace/shared/mep-license-v3/data-access';
import { CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { Customer, LicenseType } from '@hcworkspace/shared/mep-license-v3/model';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import {
  GetSession,
  SessionAcquired,
  MepAuthenticateFacade,
  Logout,
  MepAuthenticateActionTypes,
  SessionToken,
  SetToken,
  AuthenticatedLogin,
  TokenRefreshSuccess,
} from '@hcworkspace/shared/mep-authenticate/data-access';

import { LoginOrchestrationEffects } from './login-orchestration.effects';
import * as TermsActions from '@hcworkspace/shared/terms-of-service/data-access';
import * as FeatureFlagsData from '@hcworkspace/shared/feature-flags/model';

describe('LoginOrchestrationEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const router: Router = <any>{
      navigate() { },
    };

    const customerFacadeStub = <any>{
      get customer$() {
        return of();
      },
    };

    const authenticateFacadeStub = <any>{
      logout() { },
    };

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => authenticateFacadeStub },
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
    const customer = <any>{ id: '1234' };
    const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
    spyOnProperty(customerFacade, 'customer$').and.returnValue(of(customer));

    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: TermsActions.userHasAcceptedTerms() });

    expect(subject.loadLicense$).toBeObservable(
      hot('a', { a: LicenseActionTypes.loadLicense({ customerId: customer.id, licenseType: customer.licenseType }) })
    );
  });

  it('should logout the user when maximun number of allowed renewal of pooled license occurs', () => {
    const authenticateFacade: MepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    authenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid' });

    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: LicenseActionTypes.renewLicenseFailureCausedByInactivity() });

    expect(subject.logout$).toBeObservable(hot('a', { a: new Logout('uuid') }));
  });

  it('should logout the user when the renewal of pooled license failed', () => {
    const authenticateFacade: MepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    authenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid' });
    const error = 'failure';
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: LicenseActionTypes.renewLicenseFailure({ error }) });

    expect(subject.logout$).toBeObservable(hot('a', { a: new Logout('uuid') }));
  });

  it('should dispatch CustomerSelected on newCustomerSelection action', () => {
    const customer: Customer = <any>{
      id: '123',
      name: 'foo',
      ebsAccountNumber: '',
      licenseType: LicenseType.EmsPooled,
    };
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: LicenseActionTypes.newCustomerSelection({ customer: customer }) });

    expect(subject.customerSelection$).toBeObservable(
      hot('a', { a: LicenseActionTypes.CustomerSelected({ customer: customer }) })
    );
  });

  it('should dispatch clearApplicationSettings on loadLicenseSuccess action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: LicenseActionTypes.loadLicenseSuccess(<any>{}) });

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
    actions$ = hot('a', { a: LicenseActionTypes.loadInitialFeatureFlagsSuccess({ flags: <any>{} }) });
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
      a: ApplicationSettingsActionTypes.saveApplicationSettingsSuccess(<any>{ applicationSettings: payload }),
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

    actions$ = hot('a', { a: LicenseActionTypes.loadInitialFeatureFlagsSuccess(<any>{}) });

    expect(subject.loadSettings$).toBeObservable(
      hot('a', { a: ApplicationSettingsActionTypes.loadApplicationSettings() })
    );
  });

  it('should dispatch TermsActions.getAcceptanceTermsStatus on CustomerSelected action with getByTag payload set to true', () => {
    const customer = <any>{ id: '1234', sku: 'sku22' };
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
        environment: "dev",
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
        environment: "dev",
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
        environment: "dev",
        idToken: "id-token",
        type: "[Assemblies] SetAssetManager",
      }
      const results = [];
      subject.configureAssetManager$.subscribe((action) => results.push(action));
      expect(results[0]).toEqual(expected);
    })
  });
});
