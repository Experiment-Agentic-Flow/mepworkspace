import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { of } from 'rxjs';
import { LoginOrchestrationStateService } from './login-orchestration-state.service';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { UserAccessLevelFacade } from '@hcworkspace/vendorweb3d/shared/data-access';

describe('LoginOrchestrationStateService', () => {
  beforeEach(() => {
    const appSettingsFacadeStub: Partial<ApplicationSettingsFacade> = {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      applicationSettings$: of(<any>{ region: 'region', industry: 'industry' }),
    };

    const customerFacadeStub: Partial<CustomerFacade> = {
      get sku$() {
        return of('');
      },
      get customer$() {
        return of(<Customer>{ accountId: 'accountId', accountName: 'accountName', sku: 'sku' });
      },
    };

    const licenseFacadeStub = {
      license$: of({
        accountId: '123456',
        sku: 'TEST_SKU',
        uuid: '111',
      }),
    };

    const userAccessLevelFacadeStub: Partial<UserAccessLevelFacade> = {
      hasExtendedAccess$: of(true),
      hasUnlicensedTIDAccess$: of(false),
      isAuthenticated$: of(true),
      authenticationState$: of({
        hasExtendedAccess: true,
        isAuthenticated: true,
        isAuthenticatedWithTIDButNoLicense: false,
      }),
    };

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationStateService,
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: UserAccessLevelFacade, useFactory: () => userAccessLevelFacadeStub },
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
      expect(emits[0]).toEqual({ accountId: 'accountId', accountName: 'accountName', sku: 'sku' });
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

    describe('subscriptionIdSKU$', () => {
      it('should provide the subscriptionIdSKU', () => {
        const subject = TestBed.inject(LoginOrchestrationStateService);
        const emits = [];
        subject.subscriptionIdSKU$.subscribe((e) => emits.push(e));
        expect(emits[0]).toEqual('vendorweb3dSku');
      });
    });
  });

  describe('hasExtendedAccess$', () => {
    it('should provide the hasExtendedAccess$', () => {
      const subject = TestBed.inject(LoginOrchestrationStateService);
      const emits: boolean[] = [];
      subject.hasExtendedAccess$.subscribe((e) => emits.push(e));
      expect(emits[0]).toBe(true);
    });
  });

  describe('hasUnlicensedTIDAccess$', () => {
    it('should provide the hasUnlicensedTIDAccess$', () => {
      const subject = TestBed.inject(LoginOrchestrationStateService);
      const emits: boolean[] = [];
      subject.hasUnlicensedTIDAccess$.subscribe((e) => emits.push(e));
      expect(emits[0]).toBe(false);
    });
  });

  describe('isAuthenticated$', () => {
    it('should provide the isAuthenticated$', () => {
      const subject = TestBed.inject(LoginOrchestrationStateService);
      const emits: boolean[] = [];
      subject.isAuthenticated$.subscribe((e) => emits.push(e));
      expect(emits[0]).toBe(true);
    });
  });
});
