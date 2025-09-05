import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideMockActions } from '@ngrx/effects/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { EMPTY, Observable, of, throwError } from 'rxjs';

import {
  GetSession,
  MepAuthenticateActionTypes,
  MepAuthenticateFacade,
  SessionAcquired,
  TokenParserService,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import {
  CustomerActions,
  CustomerFacade,
  LicenseActions,
  LicenseFacade,
} from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer, LicenseType, TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { LoginOrchestrationEffects } from './login-orchestration.effects';
import { TestObservable } from 'jasmine-marbles/src/test-observables';
import { ObservableWithSubscriptions } from 'jest-marbles';
import * as OrchestrationActions from '../orchestration.actions';
import { SyncTSOAccountPayload } from '../orchestration.model';
import { MockService } from 'ng-mocks';
import { LicenseApiService } from '../../module-services/license-api.service';
import { FeatureFlagsActions } from '@hcworkspace/shared/feature-flags/data-access';
import { HttpResponse } from '@angular/common/http';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { getBrowserCultureLang } from '@jsverse/transloco';
import { SxmobileProjectsActions } from '@hcworkspace/sxmobile/projects/data-access';

describe('LoginOrchestrationEffects', () => {
  let actions$: Observable<any>;
  let cachesMock: any;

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
      sessionToken$: of({}),
    } as any;

    const licenseServiceStub = MockService(LicenseApiService, {
      getAccountInTSO(jwt: string): Observable<HttpResponse<any>> {
        return EMPTY;
      },
      syncAccountInTSO(payload: SyncTSOAccountPayload, jwt: string): Observable<HttpResponse<any>> {
        return EMPTY;
      },
    });

    const licenseFacadeStub: LicenseFacade = <any>{
      license$: EMPTY,
    };

    const aptrinsicServiceStub = {
      aptrinsicIdentify() {},
    };

    const tokenParserService = {
      decodeJwtClaims() {},
    };

    cachesMock = {
      keys: jest.fn().mockResolvedValue(['cache1', 'cache2']),
      delete: jest.fn().mockResolvedValue(true),
    };

    Object.defineProperty(globalThis, 'caches', {
      value: {
        keys: jest.fn().mockResolvedValue(['cache1', 'cache2']),
        delete: jest.fn().mockResolvedValue(true),
      },
      writable: true,
    });

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => authenticateFacadeStub },
        { provide: LicenseApiService, useFactory: () => licenseServiceStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: AptrinsicService, useFactory: () => aptrinsicServiceStub },
        { provide: TokenParserService, useFactory: () => tokenParserService },
        { provide: 'caches', useValue: cachesMock },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(LoginOrchestrationEffects);
    expect(effects).toBeTruthy();
  });

  it('should redirect to api error page on load feature flags failure', () => {
    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate');

    actions$ = hot('a', { a: FeatureFlagsActions.loadFeatureFlagsFailure({ error: '' }) });

    const subject = TestBed.inject(LoginOrchestrationEffects);
    expect(subject.applicationSettingsError$).toBeObservable(
      hot('a', {
        a: ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: false }),
      })
    );
    expect(routerSpy).toHaveBeenCalledWith(['projects']);
  });

  it('should redirect to api error page on application settings failure', () => {
    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate');

    actions$ = hot('a', { a: ApplicationSettingsActionTypes.applicationSettingsFailure({ error: '' }) });

    const subject = TestBed.inject(LoginOrchestrationEffects);
    expect(subject.applicationSettingsError$).toBeObservable(
      hot('a', {
        a: ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: false }),
      })
    );
    expect(routerSpy).toHaveBeenCalledWith(['projects']);
  });

  describe('sameCustomerSelection$', () => {
    it('should navigate to projects page', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      const subject = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: LicenseActions.sameCustomerSelection() });

      expect(subject.sameCustomerSelection$).toBeObservable(actions$ as TestObservable);
      expect(routerSpy).toHaveBeenCalledWith(['projects']);
    });
  });

  it('should dispatch loadLicense on CustomerActions.CustomerSelected action', () => {
    const customer = { accountId: '1234' } as any;
    const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
    jest.spyOn(customerFacade, 'customer$', 'get').mockReturnValue(of(customer));

    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: CustomerActions.CustomerSelected(customer) });

    expect(subject.loadLicense$).toBeObservable(
      hot('a', { a: LicenseActions.loadLicense({ customerId: customer.accountId, licenseType: customer.licenseType }) })
    );
  });

  it('should dispatch customerFromTSOLicense on CustomerActions.CustomerSelected action when SKU is "TSO Entitlement"', () => {
    const customer = { accountId: '1234', sku: 'TSO Entitlement' } as any;
    const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
    jest.spyOn(customerFacade, 'customer$', 'get').mockReturnValue(of(customer));

    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: CustomerActions.CustomerSelected(customer) });

    expect(subject.loadLicense$).toBeObservable(hot('a', { a: OrchestrationActions.customerFromTSOLicense() }));
  });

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

  it('should dispatch GetSession on clearApplicationSettings action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() });

    expect(subject.checkSessionAcquired$).toBeObservable(hot('a', { a: new GetSession() }));
  });

  it('should navigate to projects page on navigateToHome action', () => {
    const subject = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: OrchestrationActions.navigateToHome() });

    expect(subject.navigateToHome$).toBeObservable(<ObservableWithSubscriptions>actions$);
  });

  it('should call loadTSOLicense if no EMS license found, to check it with TSL', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: CustomerActions.NoCustomerAvailable() });

    expect(subject.invalidEMSLicense$).toBeObservable(hot('a', { a: OrchestrationActions.loadTSOLicense() }));
  });

  describe('syncTSOLicenceOnEmsSuccess$', () => {
    it('should dispatch syncAccountInTSO when loadLicenseSuccess is dispatched', () => {
      const customer = { accountId: '1234', accountName: 'Test Account' } as any;

      const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);

      jest.spyOn(customerFacade, 'customer$', 'get').mockReturnValue(of(customer));

      const license = {
        id: '1234',
        productSku: 'SKU123',
        features: ['feature1'],
        accountId: 'abc123',
        uuid: 'uuid123',
        expires: new Date(),
      };

      actions$ = hot('a', { a: LicenseActions.loadLicenseSuccess({ license }) });
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.syncTSOLicenceOnEmsSuccess$).toBeObservable(
        hot('a', { a: OrchestrationActions.syncAccountInTSO() })
      );
    });
  });

  describe('invalidLicense$', () => {
    it('should navigate to invalid-license page when loadTSOLicenceFailure is triggered', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      actions$ = hot('a', { a: OrchestrationActions.loadTSOLicenceFailure() });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.invalidLicense$).toBeObservable(actions$ as TestObservable);

      expect(routerSpy).toHaveBeenCalledWith(['invalid-license']);
    });

    it('should navigate to invalid-license page when syncAccountInTSOFailure is triggered', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      actions$ = hot('a', { a: OrchestrationActions.syncAccountInTSOFailure() });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.invalidLicense$).toBeObservable(actions$ as TestObservable);

      expect(routerSpy).toHaveBeenCalledWith(['invalid-license']);
    });
  });

  describe('checkTSOLicense$', () => {
    it('should dispatch loadTSOLicenceFailure when the response status is 204', () => {
      const response = new HttpResponse({
        status: 204,
        body: null,
      }); // Mock HttpResponse with status 204

      const licenseApiService: LicenseApiService = TestBed.inject(LicenseApiService);
      jest.spyOn(licenseApiService, 'getAccountInTSO').mockReturnValue(of(response));

      actions$ = hot('a', { a: OrchestrationActions.loadTSOLicense() });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.checkTSOLicense$).toBeObservable(hot('a', { a: OrchestrationActions.loadTSOLicenceFailure() }));
    });

    it('should dispatch CustomerSelected and loadTSOLicenseSuccess when the response contains userHasTsoEntitlements', () => {
      const response = new HttpResponse({
        status: 200,
        body: { account: { userHasTsoEntitlements: true, accountId: '123', accountName: 'Test Account' } },
      });

      const licenseApiService: LicenseApiService = TestBed.inject(LicenseApiService);
      jest.spyOn(licenseApiService, 'getAccountInTSO').mockReturnValue(of(response));

      actions$ = hot('a', { a: OrchestrationActions.loadTSOLicense() });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      const expectedActions = [
        CustomerActions.CustomerSelected({
          customer: {
            accountId: response.body.account.accountId,
            accountName: response.body.account.accountName,
            sku: LoginOrchestrationEffects.tsoSkuEntitlement,
          } as Customer,
        }),
        OrchestrationActions.loadTSOLicenseSuccess(),
      ];

      expect(subject.checkTSOLicense$).toBeObservable(
        hot('(ab)', {
          a: expectedActions[0],
          b: expectedActions[1],
        })
      );
    });

    it('should dispatch loadTSOLicenceFailure when the response does not contain userHasTsoEntitlements', () => {
      const response = new HttpResponse({
        status: 200,
        body: { account: { userHasTsoEntitlements: false } },
      });

      const licenseApiService: LicenseApiService = TestBed.inject(LicenseApiService);
      jest.spyOn(licenseApiService, 'getAccountInTSO').mockReturnValue(of(response));

      actions$ = hot('a', { a: OrchestrationActions.loadTSOLicense() });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.checkTSOLicense$).toBeObservable(hot('a', { a: OrchestrationActions.loadTSOLicenceFailure() }));
    });

    it('should dispatch loadTSOLicenceFailure when an error occurs', () => {
      const error = new Error('API error');

      const licenseApiService: LicenseApiService = TestBed.inject(LicenseApiService);
      jest.spyOn(licenseApiService, 'getAccountInTSO').mockReturnValue(throwError(() => error));

      actions$ = hot('a', { a: OrchestrationActions.loadTSOLicense() });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.checkTSOLicense$).toBeObservable(hot('a', { a: OrchestrationActions.loadTSOLicenceFailure() }));
    });
  });

  describe('syncAccountInTSO$', () => {
    it('should dispatch syncAccountInTSOSuccess when syncAccountInTSO succeeds with success response', () => {
      const customer = { accountId: '1234', accountName: 'Test Account' } as any;
      const syncAccountResponse = { status: 200, success: true }; // Mock success response

      const licenseApiService: LicenseApiService = TestBed.inject(LicenseApiService);
      jest.spyOn(licenseApiService, 'syncAccountInTSO').mockReturnValue(of(syncAccountResponse));

      actions$ = hot('a', { a: OrchestrationActions.syncAccountInTSO() });
      const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
      jest.spyOn(customerFacade, 'customer$', 'get').mockReturnValue(of(customer));

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.syncAccountInTSO$).toBeObservable(hot('a', { a: OrchestrationActions.syncAccountInTSOSuccess() }));
    });

    it('should dispatch syncAccountInTSOFailure when syncAccountInTSO returns 204 status', () => {
      const customer = { accountId: '1234', accountName: 'Test Account' } as any;
      const syncAccountResponse = { status: 204 }; // Mock failure response with 204 status

      const licenseApiService: LicenseApiService = TestBed.inject(LicenseApiService);
      jest.spyOn(licenseApiService, 'syncAccountInTSO').mockReturnValue(of(syncAccountResponse));

      actions$ = hot('a', { a: OrchestrationActions.syncAccountInTSO() });
      const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
      jest.spyOn(customerFacade, 'customer$', 'get').mockReturnValue(of(customer));

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.syncAccountInTSO$).toBeObservable(hot('a', { a: OrchestrationActions.syncAccountInTSOFailure() }));
    });

    it('should dispatch syncAccountInTSOFailure when syncAccountInTSO returns a non-success status', () => {
      const customer = { accountId: '1234', accountName: 'Test Account' } as any;
      const syncAccountResponse = { status: 500, success: false }; // Mock failure response

      const licenseApiService: LicenseApiService = TestBed.inject(LicenseApiService);
      jest.spyOn(licenseApiService, 'syncAccountInTSO').mockReturnValue(of(syncAccountResponse));

      actions$ = hot('a', { a: OrchestrationActions.syncAccountInTSO() });
      const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
      jest.spyOn(customerFacade, 'customer$', 'get').mockReturnValue(of(customer));

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.syncAccountInTSO$).toBeObservable(hot('a', { a: OrchestrationActions.syncAccountInTSOFailure() }));
    });

    it('should dispatch loadTSOLicenceFailure when syncAccountInTSO throws an error', () => {
      const customer = { accountId: '1234', accountName: 'Test Account' } as any;
      const licenseApiService: LicenseApiService = TestBed.inject(LicenseApiService);
      jest.spyOn(licenseApiService, 'syncAccountInTSO').mockReturnValue(throwError(() => new Error('API error')));

      actions$ = hot('a', { a: OrchestrationActions.syncAccountInTSO() });
      const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
      jest.spyOn(customerFacade, 'customer$', 'get').mockReturnValue(of(customer));

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.syncAccountInTSO$).toBeObservable(hot('a', { a: OrchestrationActions.loadTSOLicenceFailure() }));
    });
  });

  describe('syncAccountInTSOSuccess$', () => {
    it('should dispatch clearApplicationSettings action when syncAccountInTSOSuccess is triggered', () => {
      actions$ = hot('a', { a: OrchestrationActions.syncAccountInTSOSuccess() });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.syncAccountInTSOSuccess$).toBeObservable(
        hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() })
      );
    });
  });

  describe('clearApplicationSettings$', () => {
    it('should dispatch clearApplicationSettings action when loadTSOLicenseSuccess is triggered', () => {
      actions$ = hot('a', { a: OrchestrationActions.loadTSOLicenseSuccess() });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.clearApplicationSettings$).toBeObservable(
        hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() })
      );
    });

    it('should dispatch clearApplicationSettings action when syncAccountInTSOSuccess is triggered', () => {
      actions$ = hot('a', { a: OrchestrationActions.syncAccountInTSOSuccess() });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.clearApplicationSettings$).toBeObservable(
        hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() })
      );
    });

    describe('loadSettings$', () => {
      it('should dispatch navigateToHome when SessionAcquired action is triggered', () => {
        actions$ = hot('a', { a: new SessionAcquired() });

        const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

        expect(subject.loadSettings$).toBeObservable(
          hot('a', {
            a: OrchestrationActions.navigateToHome(),
          })
        );
      });
    });

    describe('sendGainSightInfo$', () => {
      it(`should setup the Gainsight with customer details when customer available`, () => {
        const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
        mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name' });
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.license$ = of(<any>{ productSku: 'productSku' });
        const customerFacade = TestBed.inject(CustomerFacade);
        jest
          .spyOn(customerFacade, 'customer$', 'get')
          .mockReturnValue(of(<any>{ accountId: 'accountId', accountName: 'accountName', sku: 'sku' }));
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
        mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name' });
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.license$ = of(null);
        const customerFacade = TestBed.inject(CustomerFacade);
        jest.spyOn(customerFacade, 'customer$', 'get').mockReturnValue(of(null));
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

        it('should dispatch sendGainsightInfo on loadTSOLicenseSuccess action', () => {
          const effects: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

          actions$ = hot('a', { a: OrchestrationActions.loadTSOLicenseSuccess() });

          expect(effects.dispatchGainSight$).toBeObservable(
            hot('a', {
              a: OrchestrationActions.sendGainsightInfo(),
            })
          );
        });

        it('should dispatch sendGainsightInfo on loadTSOLicenceFailure action', () => {
          const effects: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

          actions$ = hot('a', { a: OrchestrationActions.loadTSOLicenceFailure() });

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
          mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name' });
          const licenseFacade = TestBed.inject(LicenseFacade);
          licenseFacade.license$ = of(<any>{ productSku: 'productSku' });
          const customerFacade = TestBed.inject(CustomerFacade);
          jest
            .spyOn(customerFacade, 'customer$', 'get')
            .mockReturnValue(of(<any>{ accountId: 'accountId', accountName: 'accountName', sku: 'sku' }));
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
          mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name' });
          const licenseFacade = TestBed.inject(LicenseFacade);
          licenseFacade.license$ = of(null);
          const customerFacade = TestBed.inject(CustomerFacade);
          jest.spyOn(customerFacade, 'customer$', 'get').mockReturnValue(of(null));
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

        it('should set userDetails to unknown when decodeJwtClaims throws an error', () => {
          const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
          mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name' });
          const licenseFacade = TestBed.inject(LicenseFacade);
          licenseFacade.license$ = of(<any>{ productSku: 'productSku' });
          const customerFacade = TestBed.inject(CustomerFacade);
          jest
            .spyOn(customerFacade, 'customer$', 'get')
            .mockReturnValue(of(<any>{ accountId: 'accountId', accountName: 'accountName', sku: 'sku' }));
          const aptrinsicService = TestBed.inject(AptrinsicService);
          jest.spyOn(aptrinsicService, 'aptrinsicIdentify');
          const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
          const tokenParserService = TestBed.inject(TokenParserService);
          jest.spyOn(tokenParserService, 'decodeJwtClaims').mockImplementation(() => {
            throw new Error('Invalid token');
          });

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

      describe('loggedOut$', () => {
        it('should clear localStorage and caches, then dispatch reset actions', () => {
          jest.useFakeTimers();
          const effects = TestBed.inject(LoginOrchestrationEffects);
          jest.spyOn(window.localStorage, 'clear');

          actions$ = of({ type: MepAuthenticateActionTypes.LogoutSuccess });

          effects.loggedOut$.subscribe((action) => {
            expect(window.localStorage.clear).toHaveBeenCalled();
            expect(cachesMock.keys).toHaveBeenCalled();
            expect(cachesMock.delete).toHaveBeenCalledWith('cache1');
            expect(cachesMock.delete).toHaveBeenCalledWith('cache2');
            expect(action).toEqual(SxmobileProjectsActions.resetState());
          });
          jest.useRealTimers();
        });
      });
    });
  });
});
