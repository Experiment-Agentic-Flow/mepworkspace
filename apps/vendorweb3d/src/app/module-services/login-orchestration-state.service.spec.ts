import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { of } from 'rxjs';
import { LoginOrchestrationStateService } from './login-orchestration-state.service';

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
    };

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationStateService,
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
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
    describe('clearLocalStorage$', () => {
      it('should provide clearLocalStorage', () => {
        const subject = TestBed.inject(LoginOrchestrationStateService);
        const emits = [];
        subject.clearLocalStorage$.subscribe((e) => emits.push(e));
        expect(emits[0]).toEqual(false);
      });
    });
    describe('subscriptionIdSKU$', () => {
      it('should provide the subscriptionIdSKU', () => {
        const subject = TestBed.inject(LoginOrchestrationStateService);
        const emits = [];
        subject.subscriptionIdSKU$.subscribe((e) => emits.push(e));
        expect(emits[0]).toEqual('vendorweb3dSku');
      });
    });
  });
});
