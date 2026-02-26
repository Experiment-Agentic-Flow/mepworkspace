import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { of } from 'rxjs';
import { LoginOrchestrationStateService } from './login-orchestration-state.service';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { UserAccessLevelFacade } from '@hcworkspace/vendorweb3d/shared/data-access';

describe('LoginOrchestrationStateService', () => {
  let loginOrchestrationStateService: LoginOrchestrationStateService;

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
      hasBasicAccess$: of(false),
      hasExtendedAccess$: of(true),
      isAuthenticated$: of(true),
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

    loginOrchestrationStateService = TestBed.inject(LoginOrchestrationStateService);
  });

  it('should be created', () => {
    expect(loginOrchestrationStateService).toBeTruthy();
  });

  describe('customer$', () => {
    it('should provide the customer', () => {
      const emits = [];
      loginOrchestrationStateService.customer$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual({ accountId: 'accountId', accountName: 'accountName', sku: 'sku' });
    });
  });

  describe('applicationSettings$', () => {
    it('should provide the applicationSettings', () => {
      const emits = [];
      loginOrchestrationStateService.applicationSettings$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual({ region: 'region', industry: 'industry' });
    });
  });

  describe('license$', () => {
    it('should provide the license', () => {
      const emits = [];
      loginOrchestrationStateService.license$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual({
        accountId: '123456',
        sku: 'TEST_SKU',
        uuid: '111',
      });
    });

    describe('subscriptionIdSKU$', () => {
      it('should provide the subscriptionIdSKU', () => {
        const emits = [];
        loginOrchestrationStateService.subscriptionIdSKU$.subscribe((e) => emits.push(e));
        expect(emits[0]).toEqual('vendorweb3dSku');
      });
    });
  });

 describe('hasBasicAccess$', () => {
    it('should provide the hasBasicAccess$', () => {
      const emits: boolean[] = [];
      loginOrchestrationStateService.hasBasicAccess$.subscribe((e) => emits.push(e));
      expect(emits[0]).toBe(false);
    });
  });

  describe('hasExtendedAccess$', () => {
    it('should provide the hasExtendedAccess$', () => {
      const emits: boolean[] = [];
      loginOrchestrationStateService.hasExtendedAccess$.subscribe((e) => emits.push(e));
      expect(emits[0]).toBe(true);
    });
  });

  describe('isAuthenticated$', () => {
    it('should provide the isAuthenticated$', () => {
      const emits: boolean[] = [];
      loginOrchestrationStateService.isAuthenticated$.subscribe((e) => emits.push(e));
      expect(emits[0]).toBe(true);
    });
  });
});
