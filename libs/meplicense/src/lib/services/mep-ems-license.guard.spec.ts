import { MepLicenseApi } from '@hcworkspace/meplicense';
import { TestBed, inject } from '@angular/core/testing';
import { MepEmsLicenseGuard } from './mep-ems-license.guard';
import { hot, readFirst } from '@nrwl/nx/testing';
import { Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { Customer } from '@hcworkspace/data-models/estimate-models';

describe('MepEmsLicenseGuard', () => {
  let emsLicenseGuard: MepEmsLicenseGuard;

  class RouterStub {
    parseUrl(url: string): Observable<UrlTree> {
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
    loadCustomerList() {},
    selectCustomer(id: string) {},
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
    get customer$() {
      return;
    },
    checkout(sku: string) {},
    validate() {},
    get licenseCheckedOut$() {
      return;
    },
    get validationComplete$() {
      return;
    },
    get licenseValid$() {
      return;
    },
    get customerClaimAcquired$() {
      return;
    },
    get licenseLoaded$() {
      return;
    },
    fetchFeatureFlags() {},
    get featureFlagsAcquired$() {
      return;
    },
    getSession() {},
    get sessionAcquired$() {
      return;
    },
    clearSession() {},
    fetchInitialFeatureFlags() {}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MepEmsLicenseGuard,
        { provide: MepLicenseApi, useFactory: () => appApi },
        { provide: Router, useClass: RouterStub }
      ]
    });
    emsLicenseGuard = TestBed.get(MepEmsLicenseGuard);
  });

  it('should create', inject([MepEmsLicenseGuard], (guard: MepEmsLicenseGuard) => {
    expect(guard).toBeTruthy();
  }));

  describe('waitForSession', () => {
    it('should fetch initial feature flags', async () => {
      const mepLicenseApi = TestBed.get(MepLicenseApi);
      const mepLicenseApiSpy = spyOn(mepLicenseApi, 'fetchInitialFeatureFlags');

      spyOnProperty(mepLicenseApi, 'sessionAcquired$').and.returnValue(hot('ek', { e: false, k: true }));

      const expected$ = hot('-d', { d: true });

      expect(emsLicenseGuard.waitForSession()).toBeObservable(expected$);
      expect(mepLicenseApiSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('waitForCheckout', () => {
    it('should get sesssion and wait for session', async () => {
      const mepLicenseApi = TestBed.get(MepLicenseApi);

      spyOnProperty(mepLicenseApi, 'licenseCheckedOut$').and.returnValue(hot('k', { e: false, k: true }));
      spyOn(mepLicenseApi, 'getSession');

      const expected$ = hot('d', { d: true });
      spyOn(emsLicenseGuard, 'waitForSession').and.returnValue(expected$);

      expect(emsLicenseGuard.waitForCheckout()).toBeObservable(expected$);
      expect(mepLicenseApi.getSession).toHaveBeenCalled();
    });
  });

  describe('buildTree', () => {
    it('should build a tree', async () => {
      const tree = await readFirst(emsLicenseGuard.buildTree());
      expect(tree).toBeTruthy();
    });
  });

  describe('waitForValidation', () => {
    it('should return validation true when valid license and session acquired', async () => {
      const mepLicenseApi = TestBed.get(MepLicenseApi);

      spyOnProperty(mepLicenseApi, 'validationComplete$').and.returnValue(hot('ek', { e: false, k: true }));
      spyOnProperty(mepLicenseApi, 'licenseValid$').and.returnValue(hot('kk', { e: false, k: true }));
      spyOnProperty(mepLicenseApi, 'customer$').and.returnValue(hot('cc', { c: customer }));
      spyOnProperty(mepLicenseApi, 'sessionAcquired$').and.returnValue(hot('kk', { k: true }));

      const expected$ = hot('-d', { d: true });
      expect(emsLicenseGuard.waitForValidation()).toBeObservable(expected$);
    });

    it('should wait for session when valid license and session not acquired', async () => {
      const mepLicenseApi = TestBed.get(MepLicenseApi);

      spyOnProperty(mepLicenseApi, 'validationComplete$').and.returnValue(hot('ek', { e: false, k: true }));
      spyOnProperty(mepLicenseApi, 'licenseValid$').and.returnValue(hot('kk', { e: false, k: true }));
      spyOnProperty(mepLicenseApi, 'customer$').and.returnValue(hot('cc', { c: customer }));
      spyOnProperty(mepLicenseApi, 'sessionAcquired$').and.returnValue(hot('kk', { k: false }));

      spyOn(mepLicenseApi, 'getSession');
      spyOn(emsLicenseGuard, 'waitForSession').and.returnValue(hot('dd', { d: true }));

      const expected$ = hot('-d', { d: true });
      expect(emsLicenseGuard.waitForValidation()).toBeObservable(expected$);
      expect(mepLicenseApi.getSession).toHaveBeenCalled();
      expect(emsLicenseGuard.waitForSession).toHaveBeenCalled();
    });

    it('should go to the license error page when license not valid', async () => {
      const mepLicenseApi = TestBed.get(MepLicenseApi);
      spyOnProperty(mepLicenseApi, 'validationComplete$').and.returnValue(hot('ek', { e: false, k: true }));
      spyOnProperty(mepLicenseApi, 'licenseValid$').and.returnValue(hot('ek', { e: false, k: false }));
      spyOnProperty(mepLicenseApi, 'customer$').and.returnValue(hot('kk', { e: null, k: customer }));
      spyOnProperty(mepLicenseApi, 'sessionAcquired$').and.returnValue(hot('kk', { k: false }));
      const tree = new UrlTree();
      spyOn(emsLicenseGuard, 'buildTree').and.returnValue(hot('bb', { b: tree }));

      expect(emsLicenseGuard.waitForValidation()).toBeObservable(hot('-b', { b: tree }));
    });
  });

  describe('canActivate', () => {
    it('should wait for customer claim when license is valid', async () => {
      const mepLicenseApi = TestBed.get(MepLicenseApi);

      spyOnProperty(mepLicenseApi, 'customerClaimAcquired$').and.returnValue(hot('ek', { e: false, k: true }));
      spyOnProperty(mepLicenseApi, 'licenseLoaded$').and.returnValue(hot('pp', { p: true }));
      spyOnProperty(mepLicenseApi, 'customer$').and.returnValue(hot('mm', { m: customer }));
      spyOnProperty(mepLicenseApi, 'licenseValid$').and.returnValue(hot('pp', { p: true }));

      spyOn(emsLicenseGuard, 'waitForValidation').and.returnValue(hot('dd', { d: true }));

      const expected$ = hot('-d', { d: true });
      expect(emsLicenseGuard.canActivate()).toBeObservable(expected$);
    });

    it('should wait for customer claim and check out a license', async () => {
      const mepLicenseApi = TestBed.get(MepLicenseApi);

      spyOnProperty(mepLicenseApi, 'customerClaimAcquired$').and.returnValue(hot('ek', { e: false, k: true }));
      spyOnProperty(mepLicenseApi, 'licenseLoaded$').and.returnValue(hot('pp', { p: false }));
      spyOnProperty(mepLicenseApi, 'customer$').and.returnValue(hot('mm', { m: customer }));
      spyOnProperty(mepLicenseApi, 'licenseValid$').and.returnValue(hot('pp', { p: false }));
      spyOn(mepLicenseApi, 'checkout');
      spyOn(emsLicenseGuard, 'waitForCheckout').and.returnValue(hot('dd', { d: true }));

      const expected$ = hot('-d', { d: true });
      expect(emsLicenseGuard.canActivate()).toBeObservable(expected$);
      expect(mepLicenseApi.checkout).toHaveBeenCalled();
    });

    it('should wait for customer claim till validate the license', async () => {
      const mepLicenseApi = TestBed.get(MepLicenseApi);

      spyOnProperty(mepLicenseApi, 'customerClaimAcquired$').and.returnValue(hot('ek', { e: false, k: true }));
      spyOnProperty(mepLicenseApi, 'licenseLoaded$').and.returnValue(hot('pp', { p: true }));
      spyOnProperty(mepLicenseApi, 'customer$').and.returnValue(hot('mm', { m: customer }));
      spyOnProperty(mepLicenseApi, 'licenseValid$').and.returnValue(hot('pp', { p: false }));
      spyOn(mepLicenseApi, 'validate');
      spyOn(emsLicenseGuard, 'waitForValidation').and.returnValue(hot('ww', { w: false }));

      expect(emsLicenseGuard.canActivate()).toBeObservable(hot('-w', { w: false }));
      expect(mepLicenseApi.validate).toHaveBeenCalled();
    });
  });
});
