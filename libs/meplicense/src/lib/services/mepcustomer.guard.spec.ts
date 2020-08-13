import { TestBed, inject } from '@angular/core/testing';
import { MepcustomerGuard } from './mepcustomer.guard';
import { Router, UrlTree } from '@angular/router';
import { readFirst, cold, hot } from '@nrwl/nx/testing';
import { Observable, of } from 'rxjs';
import { MepLicenseApi } from './../publicapi/MepLicenseApi';
import { Customer } from '@hcworkspace/data-models/estimate-models';

describe('MepcustomerGuard', () => {
  let gguard: MepcustomerGuard;
  class RouterStub {
    parseUrl(): Observable<UrlTree> {
      return of(new UrlTree());
    }
  }

  const customer: Customer = {
    accountId: '123',
    accountName: 'foo',
    expiration: null,
    licenseState: 123,
    sku: 'sku',
    uuid: 'uuid'
  };

  const appApi: MepLicenseApi = <any>{
    get validAuthentication$() {
      return of(null);
    },
    loadCustomerList() {},
    selectCustomer() {},
    selectCurrentCustomer() {},
    get loaded$() {
      return;
    },
    get customerCount$() {
      return;
    },
    get selectedCustomer$() {
      return;
    },
    get allCustomer$() {
      return;
    },
    get customerSelected$() {
      return;
    },
    get customer$() {
      return;
    },
    get customerClaimAcquired$() {
      return;
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MepcustomerGuard,
        { provide: MepLicenseApi, useFactory: () => appApi },
        { provide: Router, useClass: RouterStub }
      ]
    });
    gguard = TestBed.get(MepcustomerGuard);
  });

  it('should create', inject([MepcustomerGuard], (guard: MepcustomerGuard) => {
    expect(guard).toBeTruthy();
  }));

  describe('buildTree', () => {
    it('should build a tree', async () => {
      const tree = await readFirst(gguard.buildTree('url'));
      expect(tree).toBeTruthy();
    });
  });

  describe('waitforCustomersToLoad', () => {
    it('should build return true when loaded', async () => {
      const testFacade = TestBed.get(MepLicenseApi);
      spyOnProperty(testFacade, 'loaded$').and.returnValue(hot('-ek', { e: false, k: true }));
      const expected$ = hot('--(d|))', { d: true });

      expect(gguard.waitforCustomersToLoad()).toBeObservable(expected$);
    });
  });

  describe('validateCustomer', () => {
    it('should validate customer when claim acquired', async () => {
      const testFacade = TestBed.get(MepLicenseApi);
      spyOnProperty(testFacade, 'customerCount$').and.returnValue(hot('ee', { e: 1 }));
      spyOnProperty(testFacade, 'customer$').and.returnValue(hot('mm', { m: customer }));
      spyOnProperty(testFacade, 'allCustomer$').and.returnValue(hot('pp', { p: [customer] }));
      spyOnProperty(testFacade, 'customerSelected$').and.returnValue(hot('bb', { b: true }));
      spyOnProperty(testFacade, 'selectedCustomer$').and.returnValue(hot('kk', { k: customer }));
      spyOnProperty(testFacade, 'customerClaimAcquired$').and.returnValue(hot('bb', { b: true }));

      const expected$ = hot('-d', { d: true });
      expect(gguard.validateCustomer()).toBeObservable(expected$);
    });

    it('should select the customer when not have selected customer', async () => {
      const testFacade = TestBed.get(MepLicenseApi);
      spyOnProperty(testFacade, 'customerCount$').and.returnValue(hot('ee', { e: 1 }));
      spyOnProperty(testFacade, 'customer$').and.returnValue(hot('mm', { m: customer }));
      spyOnProperty(testFacade, 'allCustomer$').and.returnValue(hot('pp', { p: [customer] }));
      spyOnProperty(testFacade, 'customerSelected$').and.returnValue(hot('bb', { b: false }));
      spyOnProperty(testFacade, 'selectedCustomer$').and.returnValue(hot('kk', { k: customer }));
      spyOnProperty(testFacade, 'customerClaimAcquired$').and.returnValue(hot('bb', { b: false }));
      spyOn(testFacade, 'selectCustomer');

      const expected$ = hot('-d', { d: true });
      expect(gguard.validateCustomer()).toBeObservable(expected$);
      expect(testFacade.selectCustomer).toHaveBeenCalledWith(customer);
    });

    it('should select the customer from array of customer when not have selected customer', async () => {
      const testFacade = TestBed.get(MepLicenseApi);
      spyOnProperty(testFacade, 'customerCount$').and.returnValue(hot('ee', { e: 1 }));
      spyOnProperty(testFacade, 'customer$').and.returnValue(hot('mm', { m: null }));
      spyOnProperty(testFacade, 'allCustomer$').and.returnValue(hot('pp', { p: [customer] }));
      spyOnProperty(testFacade, 'customerSelected$').and.returnValue(hot('bb', { b: false }));
      spyOnProperty(testFacade, 'selectedCustomer$').and.returnValue(hot('kk', { k: customer }));
      spyOnProperty(testFacade, 'customerClaimAcquired$').and.returnValue(hot('bb', { b: false }));
      spyOn(testFacade, 'selectCustomer');

      const expected$ = hot('-d', { d: true });
      expect(gguard.validateCustomer()).toBeObservable(expected$);
      expect(testFacade.selectCustomer).toHaveBeenCalledWith(customer);
    });

    it('should select the current customer when already selected', async () => {
      const testFacade = TestBed.get(MepLicenseApi);
      spyOnProperty(testFacade, 'customerCount$').and.returnValue(hot('ee', { e: 1 }));
      spyOnProperty(testFacade, 'customer$').and.returnValue(hot('mm', { m: customer }));
      spyOnProperty(testFacade, 'allCustomer$').and.returnValue(hot('pp', { p: [customer] }));
      spyOnProperty(testFacade, 'customerSelected$').and.returnValue(hot('bb', { b: true }));
      spyOnProperty(testFacade, 'selectedCustomer$').and.returnValue(hot('kk', { k: customer }));
      spyOnProperty(testFacade, 'customerClaimAcquired$').and.returnValue(hot('bb', { b: false }));
      spyOn(testFacade, 'selectCurrentCustomer');

      const expected$ = hot('-d', { d: true });
      expect(gguard.validateCustomer()).toBeObservable(expected$);
      expect(testFacade.selectCurrentCustomer).toHaveBeenCalledWith(customer);
    });

    it('should not select the customer if we have more one than one customers when not selected', async () => {
      const testFacade = TestBed.get(MepLicenseApi);
      spyOnProperty(testFacade, 'customerCount$').and.returnValue(cold('ee', { e: 2 }));
      spyOnProperty(testFacade, 'customer$').and.returnValue(hot('mm', { m: null }));
      spyOnProperty(testFacade, 'allCustomer$').and.returnValue(cold('-pp', { p: [customer, customer] }));
      spyOnProperty(testFacade, 'customerSelected$').and.returnValue(hot('bb', { b: false }));
      spyOnProperty(testFacade, 'selectedCustomer$').and.returnValue(cold('kk', { k: null }));
      spyOnProperty(testFacade, 'customerClaimAcquired$').and.returnValue(hot('bb', { b: false }));
      spyOn(testFacade, 'selectCustomer');
      spyOn(testFacade, 'selectCurrentCustomer');

      const expected$ = cold('-d', { d: false });
      expect(gguard.validateCustomer()).toBeObservable(expected$);
      expect(testFacade.selectCustomer).not.toHaveBeenCalled();
      expect(testFacade.selectCurrentCustomer).not.toHaveBeenCalled();
    });
  });

  describe('canActivate', () => {
    it('should activate when valid authentication and one customer', async () => {
      const testFacade = TestBed.get(MepLicenseApi);
      spyOnProperty(testFacade, 'validAuthentication$').and.returnValue(hot('b', { b: true }));
      spyOnProperty(testFacade, 'loaded$').and.returnValue(hot('k', { k: true }));
      spyOn(gguard, 'validateCustomer').and.returnValue(hot('-x', { x: true }));

      const expected$ = hot('-d', { d: true });
      expect(gguard.canActivate()).toBeObservable(expected$);
    });

    it('should not activate and navigate to landing page when not valid authentication', async () => {
      const testFacade = TestBed.get(MepLicenseApi);
      spyOnProperty(testFacade, 'validAuthentication$').and.returnValue(hot('b', { b: false }));
      spyOn(gguard, 'buildTree').withArgs('login').and.returnValue(hot('-b', { b: 'login' }));

      const expected$ = hot('-d', { d: 'login' });
      expect(gguard.canActivate()).toBeObservable(expected$);
    });

    it('should load customer when not loaded', async () => {
      const testFacade = TestBed.get(MepLicenseApi);
      spyOnProperty(testFacade, 'validAuthentication$').and.returnValue(hot('b', { b: true }));
      spyOnProperty(testFacade, 'loaded$').and.returnValue(hot('k', { k: false }));
      spyOn(gguard, 'validateCustomer').and.returnValue(hot('-x', { x: false }));
      spyOn(gguard, 'waitforCustomersToLoad').and.returnValue(hot('w', { w: true }));
      spyOn(gguard, 'buildTree').withArgs('customers').and.returnValue(hot('-b', { b: 'customers' }));
      spyOn(testFacade, 'loadCustomerList');

      const expected$ = hot('-d', { d: 'customers' });
      expect(gguard.canActivate()).toBeObservable(expected$);
      expect(testFacade.loadCustomerList).toHaveBeenCalled();
    });
  });
});
