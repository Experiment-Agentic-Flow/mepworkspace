import { TestBed } from '@angular/core/testing';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { of } from 'rxjs';
import { LoginOrchestrationStateService } from './login-ochestration-state.service';

describe('LoginOrchestrationStateService', () => {
  beforeEach(() => {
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
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
      ],
    });
  });

  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      const subject = TestBed.inject(LoginOrchestrationStateService);
      expect(subject).toBeTruthy();
    });
  });

  describe('customer$', () => {
    it('should provide the customer', () => {
      const subject = TestBed.inject(LoginOrchestrationStateService);
      const emits = [];
      subject.customer$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual({ id: 'accountId', name: 'accountName', sku: 'sku' });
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

  describe('subscriptionIdSKU$', () => {
    it('should provide the subscriptionIdSKU', () => {
      const subject = TestBed.inject(LoginOrchestrationStateService);
      const emits = [];
      subject.subscriptionIdSKU$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual('estimationconstructSku');
    });
  });
});
