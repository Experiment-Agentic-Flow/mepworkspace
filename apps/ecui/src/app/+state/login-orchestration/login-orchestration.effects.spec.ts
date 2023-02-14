import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import * as MepAuthenticateActionTypes from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { EMPTY, Observable, of } from 'rxjs';

import {
  GetSession,
  MepAuthenticateEffects,
  MepAuthenticateFacade,
  MepCredentialService,
  SessionAcquired,
  TokenParserService,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  CustomerActions,
  CustomerFacade,
  LicenseActions,
  LicenseFacade,
} from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer, LicenseType } from '@hcworkspace/shared/platform/mep-license/model';

import * as LayersAction from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { loadStyles } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { loadScales } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import * as TermsActions from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { RequestLoadUserSettings } from '@hcworkspace/shared/platform/user-settings-data-access';
import { getBrowserCultureLang } from '@ngneat/transloco';
import { provideMockStore } from '@ngrx/store/testing';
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
        { provide: MepAuthenticateFacade, useFactory: () => authenticateFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: AptrinsicService, useFactory: () => aptrinsicServiceStub },
        { provide: MepCredentialService, useFactory: () => mepCredentialService },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(LoginOrchestrationEffects);
    expect(effects).toBeTruthy();
  });

  describe('sameCustomerSelection$', () => {
    it('should navigate to libraries page', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const subject = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: LicenseActions.sameCustomerSelection() });

      expect(subject.sameCustomerSelection$).toBeObservable(hot('a', { a: LicenseActions.sameCustomerSelection() }));
      expect(routerSpy).toHaveBeenCalledWith(['libraries']);
    });
  });

  // it('should dispatch CheckoutLicense on TermsActions.userHasAcceptedTerms action', () => {
  //   const customer = { id: '1234' } as any;
  //   const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
  //   spyOnProperty(customerFacade, 'customer$').and.returnValue(of(customer));

  //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

  //   actions$ = hot('a', { a: CustomerActions.CustomerSelected });

  //   expect(subject.loadLicense$).toBeObservable(
  //     hot('a', { a: LicenseActions.loadLicense({ customerId: customer.id, licenseType: customer.licenseType }) })
  //   );
  // });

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

  // it('should dispatch clearApplicationSettings on loadLicenseSuccess action', () => {
  //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

  //   actions$ = hot('a', { a: LicenseActions.loadLicenseSuccess({} as any) });

  //   expect(subject.clearApplicationSettings$).toBeObservable(
  //     hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() })
  //   );
  // });

  it('should dispatch GetSession on userHasAcceptedTerms action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    actions$ = hot('a', { a: TermsActions.userHasAcceptedTerms() });
    expect(subject.getSession$).toBeObservable(hot('a', { a: new GetSession() }));
  });

  it('should dispatch GetSession on acceptedTermsSuccess action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    actions$ = hot('a', { a: TermsActions.acceptedTermsSuccess() });
    expect(subject.getSession$).toBeObservable(hot('a', { a: new GetSession() }));
  });

  // it('should dispatch loadApplicationSettings on loadInitialFeatureFlagsSuccess action', () => {
  //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
  //   actions$ = hot('a', { a: LicenseActions.loadInitialFeatureFlagsSuccess({ flags: {} as any }) });
  //   expect(subject.loadSettings$).toBeObservable(
  //     hot('a', {
  //       a: ApplicationSettingsActionTypes.loadApplicationSettings(),
  //     })
  //   );
  // });

  // it('should redirect to region page on selectRegionForApplicationSettings action', () => {
  //   const router = TestBed.inject(Router);
  //   const routerSpy = spyOn(router, 'navigate');
  //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

  //   actions$ = hot('a', { a: ApplicationSettingsActionTypes.selectRegionForApplicationSettings() });

  //  // expect(subject.selectRegion$).toBeObservable(actions$);
  //   expect(routerSpy).toHaveBeenCalledWith(['region']);
  // });

  // it('should dispatch updateApplicationSettingsLoading and loadFeatureFlagsByGroup on saveApplicationSettingsSuccess action', () => {
  //   const router = TestBed.inject(Router);
  //   const routerSpy = spyOn(router, 'navigate');
  //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

  //   const payload = {
  //     region: 'UK',
  //   };
  //   actions$ = hot('a', {
  //     a: ApplicationSettingsActionTypes.saveApplicationSettingsSuccess({ applicationSettings: payload } as any),
  //   });

  // expect(subject.fetchFlagsByRegion$).toBeObservable(
  //   hot('(ab)', {
  //     a: LicenseActions.loadFeatureFlagsByGroup({ region: 'UK' }),
  //     b: ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
  //   })
  // );
  //   expect(routerSpy).toHaveBeenCalledWith(['projects']);
  // });

  it(`should dispatch loadInitialFeatureFlags, and "${loadScales()}" on SessionAcquired action`, () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new SessionAcquired() });

    expect(subject.loadFeatureFlags$).toBeObservable(
      hot('(abcd)', {
        a: LicenseActions.loadInitialFeatureFlags(),
        b: loadScales(),
        c: LayersAction.initializeLayersForest(),
        d: loadStyles(),
      })
    );
  });

  it('should dispatch RequestLoadUserSettings on loadInitialFeatureFlagsSuccess action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    actions$ = hot('a', { a: LicenseActions.loadInitialFeatureFlagsSuccess });
    expect(subject.loadSettings$).toBeObservable(hot('a', { a: new RequestLoadUserSettings() }));
  });

  it(`should dispatch sendGainsightInfo and "${OrchestrationActions.doWorkBehindFeatureFlag()}" on loadLicenseSuccess action`, () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    actions$ = hot('a', { a: LicenseActions.loadLicenseSuccess({} as any) });

    expect(subject.dispatchGainSight$).toBeObservable(
      hot('(ab)', {
        a: OrchestrationActions.sendGainsightInfo(),
        b: OrchestrationActions.doWorkBehindFeatureFlag(),
      })
    );
  });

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
  // it('should dispatch sendGainsightInfo on saveApplicationSettingsSuccess action', () => {
  //   const router = TestBed.inject(Router);
  //   const routerSpy = spyOn(router, 'navigate');
  //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

  //   const payload = {
  //     region: 'UK',
  //   };
  //   actions$ = hot('a', {
  //     a: ApplicationSettingsActionTypes.saveApplicationSettingsSuccess({ applicationSettings: payload } as any),
  //   });

  //   expect(subject.dispatchGainSight$).toBeObservable(
  //     hot('(a)', {
  //       a: LoginOrchestrationActions.sendGainsightInfo(),
  //     })
  //   );

  describe('sendGainSightInfo', () => {
    it('should setup the gain sight with customer details and set the first name and last name with values from the token', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name' });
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
        'http://wso2.org/claims/firstname': 'test',
        'http://wso2.org/claims/lastname': 'test2',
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
  it('should set closetabs = true on local storage when LogoutSuccess action is dispatched', (done) => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.isAuthenticated$ = of(false);
    mepAuthenticateFacade.sessionToken$ = of({ uuid: 'uuid' } as any);
    const subject = TestBed.inject(MepAuthenticateEffects);
    localStorage.setItem = jasmine.createSpy('setItem');
    actions$ = hot('a', { a: new MepAuthenticateActionTypes.LogoutSuccess({} as any) });
    const emissions = [];
    subject.loggedOut$.subscribe((result) => {
      emissions.push(result);
      done();
    });
    getTestScheduler().flush();
    expect(emissions[0]).toEqual([new MepAuthenticateActionTypes.LogoutSuccess({} as any), false]);
  });
});
// });
