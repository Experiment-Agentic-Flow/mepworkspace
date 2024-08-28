import { LoginOrchestrationStateService } from './login-ochestration-state.service';
import { TestBed } from '@angular/core/testing';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { of } from 'rxjs';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('LoginOrchestrationStateService', () => {
  beforeEach(() => {
    const appSettingsFacadeStub: ApplicationSettingsFacade = <any>{
      applicationSettings$: of(<any>{ region: 'region', industry: 'industry' }),
    };

    const customerFacadeStub = {
      get sku$() {
        return '';
      },
      get customer$() {
        return of(<any>{ id: 'accountId', name: 'accountName', sku: 'sku' });
      },
    } as any;

    const licenseFacadeStub = {
      license$: of({
        accountId: '123456',
        sku: 'TEST_SKU',
        uuid: '111',
      }),
      featureFlagData$: of({ TruEst_HCUI_ClearLocalStorage: true }),
    };

    const featureFlagsApiStub = {     
      featureFlagData$: of({ TruEst_HCUI_ClearLocalStorage: true }),
    };

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationStateService,
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(LoginOrchestrationStateService);
    expect(subject).toBeTruthy();
  });

  describe('customer$', () => {
    it('should provide the customer', () => {
      const subject = TestBed.inject(LoginOrchestrationStateService);
      const emits = [];
      subject.customer$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual({ id: 'accountId', name: 'accountName', sku: 'sku' });
    });
  });

  describe('applicationSettings$', () => {
    it('should provide the applicationSettings', () => {
      const subject = TestBed.inject(LoginOrchestrationStateService);
      const emits = [];
      subject.applicationSettings$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual({ region: 'region', industry: 'industry' });
    });
  });
  describe('license$', () => {
    it('should provide the license', () => {
      const subject = TestBed.inject(LoginOrchestrationStateService);
      const emits = [];
      subject.license$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual({
        accountId: '123456',
        sku: 'TEST_SKU',
        uuid: '111',
      });
    });
  });

  describe('clearLocalStorage$', () => {
    [true, false].forEach((value) => {
      it(`should provide clearLocalStorage flag value from featureFlagsApi: value=${value}`, () => {
        const facade = TestBed.inject(FeatureFlagsApi);
        facade.featureFlagData$ = of({ TruEst_HCUI_ClearLocalStorage: value } as FeatureToggleData);

        const subject = TestBed.inject(LoginOrchestrationStateService);
        const emits = [];
        subject.clearLocalStorage$.subscribe((e) => emits.push(e));
        expect(emits[0]).toEqual(value);
      });
    });
  });
  describe('subscriptionIdSKU$', () => {
    it('should provide the subscriptionIdSKU', () => {
      const subject = TestBed.inject(LoginOrchestrationStateService);
      const emits = [];
      subject.subscriptionIdSKU$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual('estimationmepSku');
    });
  });

});
