import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideMockActions } from '@ngrx/effects/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';

import {
  GetSession,
  MepAuthenticateActionTypes,
  MepAuthenticateFacade,
  SessionToken,
  TokenParserService,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import * as OrchestrationActions from '../orchestration.actions';
import {
  CustomerActions,
  CustomerFacade,
  LicenseActions,
  LicenseFacade,
} from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer, LicenseType, TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { LoginOrchestrationEffects } from './login-orchestration.effects';
import { Observable, EMPTY, of } from 'rxjs';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { getBrowserCultureLang } from '@jsverse/transloco';
import {
  DownloadFilesActions,
  GuestTermsActions,
  ProductActions,
  FittingIssuesActions,
} from '@hcworkspace/vendorweb3d/shared/data-access';
import { HomePageActions } from '@hcworkspace/vendorweb3d/homepage/data-access';
import { ManufacturersActions } from '@hcworkspace/vendorweb3d/manufacturers/data-access';
import { RequestLicenseActions } from '@hcworkspace/vendorweb3d/request-license/data-access';
import { SearchActions } from '@hcworkspace/vendorweb3d/search/data-access';

describe('LoginOrchestrationEffects', () => {
  let actions$: Observable<unknown>;

  beforeEach(() => {
    const router: Partial<Router> = {
      navigate: () => Promise.resolve(true),
    };

    const customerFacadeStub: Partial<CustomerFacade> = {
      customer$: EMPTY,
    };

    const authenticateFacadeStub: Partial<MepAuthenticateFacade> = {
      logout: () => {},
    };

    const licenseFacadeStub: Partial<LicenseFacade> = {
      license$: EMPTY,
    };

    const aptrinsicServiceStub = {
      aptrinsicIdentify() {},
    };

    const tokenParserService = {
      decodeJwtClaims() {},
    };

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => authenticateFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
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
    it('should navigate to homepage', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      const effects = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: LicenseActions.sameCustomerSelection() });

      effects.sameCustomerSelection$.subscribe(() => {
        expect(routerSpy).toHaveBeenCalledWith(['homepage']);
      });
    });
  });

  it('should navigate to the homepage on SessionAcquired action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate');
    const effects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: { type: MepAuthenticateActionTypes.SessionAcquired } });
    effects.loadSettings$.subscribe();
    getTestScheduler().flush();

    expect(routerSpy).toHaveBeenCalledWith(['homepage']);
  });

  it('should dispatch CheckoutLicense on CustomerActions.CustomerSelected action', () => {
    const customer: Customer = {
      accountId: '1234',
      accountName: 'foo',
      expiration: '',
      sku: '',
      uuid: '',
      productName: '',
      ebsAccountNumber: '',
      licenseType: LicenseType.EmsPooled,
    };
    const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
    customerFacade.customer$ = of(customer);

    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: CustomerActions.CustomerSelected({ customer }) });

    expect(subject.loadLicense$).toBeObservable(
      hot('a', { a: LicenseActions.loadLicense({ customerId: customer.accountId, licenseType: customer.licenseType }) })
    );
  });

  it('should dispatch CustomerSelected on newCustomerSelection action', () => {
    const customer: Customer = {
      accountId: '123',
      accountName: 'foo',
      expiration: '',
      sku: '',
      uuid: '',
      productName: '',
      ebsAccountNumber: '',
      licenseType: LicenseType.EmsPooled,
    };
    const effects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: LicenseActions.newCustomerSelection({ customer }) });

    expect(effects.customerSelection$).toBeObservable(
      hot('a', {
        a: CustomerActions.CustomerSelected({ customer }),
      })
    );
  });

  it('should dispatch GetSession on clearApplicationSettings action', () => {
    const effects = TestBed.inject(LoginOrchestrationEffects);
    actions$ = hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() });

    expect(effects.checkSessionAcquired$).toBeObservable(hot('a', { a: new GetSession() }));
  });

  describe('sendGainsightInfo$', () => {
    it('should dispatch sendGainsightInfo on loadLicenseSuccess action', () => {
      const effects: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      const trimbleLicense: TrimbleLicense = {
        id: 'id-license',
        accountName: 'account-name',
        features: [],
        accountId: 'account-id',
        uuid: 'uuid',
        expires: new Date(),
        productSku: '',
      };

      actions$ = hot('a', { a: LicenseActions.loadLicenseSuccess({ license: trimbleLicense }) });

      expect(effects.dispatchGainSight$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.sendGainsightInfo(),
        })
      );
    });

    it('should dispatch sendGainsightInfo on NoCustomerAvailable action', () => {
      const effects: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: CustomerActions.NoCustomerAvailable() });

      expect(effects.dispatchGainSight$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.sendGainsightInfo(),
        })
      );
    });
  });

  describe('sendGainSightInfo$', () => {
    it(`should setup the Gainsight with customer details when customer available`, () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<SessionToken>{ uuid: 'uuid', email: 'email', name: 'name' });
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of(<TrimbleLicense>{ productSku: 'productSku' });
      const customerFacade = TestBed.inject(CustomerFacade);
      customerFacade.customer$ = of(<Customer>{ accountId: 'accountId', accountName: 'accountName', sku: 'sku' });
      const aptrinsicService = TestBed.inject(AptrinsicService);
      jest.spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const tokenValue = {
        given_name: 'test',
        family_name: 'test2',
      };
      const tokenParserService = TestBed.inject(TokenParserService);
      jest.spyOn(tokenParserService, 'decodeJwtClaims').mockReturnValue(tokenValue);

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

    it(`should setup the Gainsight without customer details when no customer`, () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<SessionToken>{ uuid: 'uuid', email: 'email', name: 'name' });
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of(null);
      const customerFacade = TestBed.inject(CustomerFacade);
      customerFacade.customer$ = of(null);
      const aptrinsicService = TestBed.inject(AptrinsicService);
      jest.spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const tokenValue = {
        given_name: 'test',
        family_name: 'test2',
      };
      const tokenParserService = TestBed.inject(TokenParserService);
      jest.spyOn(tokenParserService, 'decodeJwtClaims').mockReturnValue(tokenValue);

      actions$ = hot('a', { a: OrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          jasmine.objectContaining({
            firstName: 'test',
            lastName: 'test2',
            id: 'uuid',
            email: 'email',
            subscriptionId: null,
            BrowserLanguage: getBrowserCultureLang(),
          }),
          null
        );
        getTestScheduler().flush();
      });
    });
  });

  it('should redirect to request license page on NoCustomerAvailable action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate');
    const effects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: CustomerActions.NoCustomerAvailable() });

    effects.invalidLicense$.subscribe(() => {
      expect(routerSpy).toHaveBeenCalledWith(['request-license']);
    });
  });

  it('should dispatch clearApplicationSettings on loadLicenseSuccess', () => {
    const customer: Customer = {
      accountId: '1',
      accountName: 'test',
      expiration: '',
      sku: '',
      uuid: '',
      productName: '',
      ebsAccountNumber: '',
      licenseType: LicenseType.EmsPooled,
    };
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.customer$ = of(customer);
    const effects = TestBed.inject(LoginOrchestrationEffects);
    const trimbleLicense: TrimbleLicense = {
      id: 'id',
      accountName: 'name',
      features: [],
      accountId: 'accountId',
      uuid: 'uuid',
      expires: new Date(),
      productSku: 'sku',
    };

    actions$ = hot('a', { a: LicenseActions.loadLicenseSuccess({ license: trimbleLicense }) });

    expect(effects.clearApplicationSettings$).toBeObservable(
      hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() })
    );
  });

  it('should dispatch all reset state actions on LogoutSuccess', () => {
    jest.spyOn(Storage.prototype, 'clear');
    Object.defineProperty(window, 'caches', {
      value: { keys: jest.fn().mockResolvedValue([]) },
      configurable: true,
      writable: true,
    });
    const effects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: { type: MepAuthenticateActionTypes.LogoutSuccess } });

    expect(effects.loggedOut$).toBeObservable(
      hot('(abcdefgh)', {
        a: DownloadFilesActions.resetState(),
        b: GuestTermsActions.resetState(),
        c: ProductActions.resetState(),
        d: HomePageActions.resetState(),
        e: ManufacturersActions.resetState(),
        f: RequestLicenseActions.resetState(),
        g: SearchActions.resetState(),
        h: FittingIssuesActions.resetState(),
      })
    );
  });

  describe('sendGainSightInfo$ error handling', () => {
    it('should use fallback user details when decodeJwtClaims throws', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<SessionToken>{ uuid: 'uuid', email: 'email', name: 'name' });
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of(<TrimbleLicense>{ productSku: 'productSku' });
      const customerFacade = TestBed.inject(CustomerFacade);
      customerFacade.customer$ = of(null);
      const aptrinsicService = TestBed.inject(AptrinsicService);
      const aptrinsicSpy = jest.spyOn(aptrinsicService, 'aptrinsicIdentify');
      const tokenParserService = TestBed.inject(TokenParserService);
      jest.spyOn(tokenParserService, 'decodeJwtClaims').mockImplementation(() => {
        throw new Error('parse error');
      });
      const subject = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: OrchestrationActions.sendGainsightInfo() });
      subject.sendGainSightInfo$.subscribe();
      getTestScheduler().flush();

      expect(aptrinsicSpy).toHaveBeenCalledWith(
        expect.objectContaining({ firstName: 'unknown', lastName: 'unknown' }),
        null
      );
    });

    it('should build GainsightAccount when customer is available', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<SessionToken>{ uuid: 'uuid', email: 'email', name: 'name' });
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of(<TrimbleLicense>{ productSku: 'productSku' });
      const customerFacade = TestBed.inject(CustomerFacade);
      customerFacade.customer$ = of(<Customer>{ accountId: 'accountId', accountName: 'accountName', sku: 'sku' });
      const aptrinsicService = TestBed.inject(AptrinsicService);
      const aptrinsicSpy = jest.spyOn(aptrinsicService, 'aptrinsicIdentify');
      const tokenParserService = TestBed.inject(TokenParserService);
      jest.spyOn(tokenParserService, 'decodeJwtClaims').mockReturnValue({ given_name: 'Jane', family_name: 'Doe' });
      const subject = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: OrchestrationActions.sendGainsightInfo() });
      subject.sendGainSightInfo$.subscribe();
      getTestScheduler().flush();

      expect(aptrinsicSpy).toHaveBeenCalledWith(
        expect.objectContaining({ firstName: 'Jane', lastName: 'Doe', id: 'uuid', email: 'email' }),
        expect.objectContaining({ id: 'accountId', name: 'accountName', Program: 'sku' })
      );
    });
  });
});
