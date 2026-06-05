import { TestBed } from '@angular/core/testing';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { of } from 'rxjs';
import { LoginOrchestrationStateService } from './login-ochestration-state.service';

describe('LoginOrchestrationStateService', () => {
  let customerFacadeStub: Partial<CustomerFacade>;
  let licenseFacadeStub: Partial<LicenseFacade>;

  beforeEach(() => {
    customerFacadeStub = {
      customer$: of(<any>{ id: 'accountId', name: 'accountName', sku: 'sku' }),
    };

    licenseFacadeStub = {
      license$: of(<any>{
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
    it('should emit customer data from CustomerFacade when subscribed', () => {
      const subject = TestBed.inject(LoginOrchestrationStateService);
      const emits: any[] = [];
      subject.customer$.subscribe((e) => emits.push(e));
      expect(emits.length).toBe(1);
      expect(emits[0]).toEqual({ id: 'accountId', name: 'accountName', sku: 'sku' });
    });
  });

  describe('license$', () => {
    it('should emit license data from LicenseFacade when subscribed', () => {
      const subject = TestBed.inject(LoginOrchestrationStateService);
      const emits: any[] = [];
      subject.license$.subscribe((e) => emits.push(e));
      expect(emits.length).toBe(1);
      expect(emits[0]).toEqual({
        accountId: '123456',
        sku: 'TEST_SKU',
        uuid: '111',
      });
    });
  });

  describe('subscriptionIdSKU$', () => {
    it('should emit the ecui subscription SKU identifier when subscribed', () => {
      const subject = TestBed.inject(LoginOrchestrationStateService);
      const emits: string[] = [];
      subject.subscriptionIdSKU$.subscribe((e) => emits.push(e));
      expect(emits.length).toBe(1);
      expect(emits[0]).toBe('estimationconstructSku');
    });
  });

  describe('applicationSettings$', () => {
    it('should emit default application settings with null region and industry when subscribed', () => {
      const subject = TestBed.inject(LoginOrchestrationStateService);
      const emits: any[] = [];
      subject.applicationSettings$.subscribe((e) => emits.push(e));
      expect(emits.length).toBe(1);
      expect(emits[0]).toEqual({ region: null, industry: null });
    });
  });
});
