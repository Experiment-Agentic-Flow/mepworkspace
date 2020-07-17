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
    loadAll() {},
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

  it('should ...', inject([MepEmsLicenseGuard], (guard: MepEmsLicenseGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should wait for session', async () => {
    const mepLicenseApi = TestBed.get(MepLicenseApi);
    const mepLicenseApiSpy = spyOn(mepLicenseApi, 'fetchInitialFeatureFlags');

    spyOnProperty(mepLicenseApi, 'sessionAcquired$').and.returnValue(hot('ek', { e: false, k: true }));

    const expected$ = hot('-d', { d: true });

    expect(emsLicenseGuard.waitForSession()).toBeObservable(expected$);
    expect(mepLicenseApiSpy).toHaveBeenCalledTimes(1);
  });

  it('should wait for checkout', async () => {
    const testFacade = TestBed.get(MepLicenseApi);

    spyOnProperty(testFacade, 'licenseCheckedOut$').and.returnValue(hot('k', { e: false, k: true }));
    spyOn(testFacade, 'getSession').and.callFake(() => {});

    const expected$ = hot('d', { d: true });
    spyOn(emsLicenseGuard, 'waitForSession').and.returnValue(expected$);
    expect(emsLicenseGuard.waitForCheckout()).toBeObservable(expected$);
  });

  it('should build a tree', async () => {
    const tree = await readFirst(emsLicenseGuard.buildTree());
    expect(tree).toBeTruthy();
  });

  it('should wait for validation', async () => {
    const testFacade = TestBed.get(MepLicenseApi);

    spyOnProperty(testFacade, 'validationComplete$').and.returnValue(hot('ek', { e: false, k: true }));
    spyOnProperty(testFacade, 'licenseValid$').and.returnValue(hot('kk', { e: false, k: true }));
    spyOnProperty(testFacade, 'customer$').and.returnValue(hot('kk', { e: null, k: customer }));
    spyOnProperty(testFacade, 'sessionAcquired$').and.returnValue(hot('kk', { k: true }));
    spyOn(testFacade, 'getSession').and.callFake(() => {});
    spyOn(emsLicenseGuard, 'waitForSession').and.returnValue(hot('dd', { d: true }));

    const expected$ = hot('-d', { d: true });
    expect(emsLicenseGuard.waitForValidation()).toBeObservable(expected$);
  });

  it('should wait for validation 2', async () => {
    const testFacade = TestBed.get(MepLicenseApi);

    spyOnProperty(testFacade, 'validationComplete$').and.returnValue(hot('ek', { e: false, k: true }));
    spyOnProperty(testFacade, 'licenseValid$').and.returnValue(hot('kk', { e: false, k: true }));
    spyOnProperty(testFacade, 'customer$').and.returnValue(hot('kk', { e: null, k: customer }));
    spyOnProperty(testFacade, 'sessionAcquired$').and.returnValue(hot('kk', { k: false }));
    spyOn(testFacade, 'getSession').and.callFake(() => {});
    spyOn(emsLicenseGuard, 'waitForSession').and.returnValue(hot('dd', { d: true }));

    const expected$ = hot('-d', { d: true });
    expect(emsLicenseGuard.waitForValidation()).toBeObservable(expected$);
  });

  it('should wait for validation 3', async () => {
    const testFacade = TestBed.get(MepLicenseApi);

    spyOnProperty(testFacade, 'validationComplete$').and.returnValue(hot('ek', { e: false, k: true }));
    spyOnProperty(testFacade, 'licenseValid$').and.returnValue(hot('kk', { e: false, k: false }));
    spyOnProperty(testFacade, 'customer$').and.returnValue(hot('kk', { e: null, k: customer }));
    spyOnProperty(testFacade, 'sessionAcquired$').and.returnValue(hot('kk', { k: false }));
    spyOn(testFacade, 'getSession').and.callFake(() => {});
    spyOn(emsLicenseGuard, 'waitForSession').and.returnValue(hot('dd', { d: true }));
    spyOn(emsLicenseGuard, 'buildTree').and.returnValue(hot('bb', { b: true }));

    const expected$ = hot('-b', { b: true });

    expect(emsLicenseGuard.waitForValidation()).toBeObservable(expected$);
  });

  it('should wait for customer claim', async () => {
    const testFacadeLicense = TestBed.get(MepLicenseApi);
    const testFacadeCustomer = TestBed.get(MepLicenseApi);

    spyOnProperty(testFacadeLicense, 'customerClaimAcquired$').and.returnValue(hot('ek', { e: false, k: true }));
    spyOnProperty(testFacadeLicense, 'licenseLoaded$').and.returnValue(hot('pp', { p: true }));
    spyOnProperty(testFacadeCustomer, 'customer$').and.returnValue(hot('mm', { m: customer }));
    spyOnProperty(testFacadeLicense, 'licenseValid$').and.returnValue(hot('pp', { p: true }));
    spyOn(testFacadeLicense, 'validate').and.callFake(() => {});
    spyOn(emsLicenseGuard, 'waitForValidation').and.returnValue(hot('dd', { d: true }));

    const expected$ = hot('-d', { d: true });
    expect(emsLicenseGuard.waitForCustomerClaim()).toBeObservable(expected$);
  });

  it('should wait for customer claim and check out a license', async () => {
    const testFacade = TestBed.get(MepLicenseApi);

    spyOnProperty(testFacade, 'customerClaimAcquired$').and.returnValue(hot('ek', { e: false, k: true }));
    spyOnProperty(testFacade, 'licenseLoaded$').and.returnValue(hot('pp', { p: false }));
    spyOnProperty(testFacade, 'customer$').and.returnValue(hot('mm', { m: customer }));
    spyOnProperty(testFacade, 'licenseValid$').and.returnValue(hot('pp', { p: false }));
    spyOn(testFacade, 'checkout').and.callFake(a => {});
    spyOn(emsLicenseGuard, 'waitForCheckout').and.returnValue(hot('dd', { d: true }));

    const expected$ = hot('-d', { d: true });
    expect(emsLicenseGuard.waitForCustomerClaim()).toBeObservable(expected$);
  });

  it('should wait for customer claim and check out a license 2', async () => {
    const testFacade = TestBed.get(MepLicenseApi);

    spyOnProperty(testFacade, 'customerClaimAcquired$').and.returnValue(hot('ek', { e: false, k: true }));
    spyOnProperty(testFacade, 'licenseLoaded$').and.returnValue(hot('pp', { p: true }));
    spyOnProperty(testFacade, 'customer$').and.returnValue(hot('mm', { m: customer }));
    spyOnProperty(testFacade, 'licenseValid$').and.returnValue(hot('pp', { p: false }));
    spyOnProperty(testFacade, 'validationComplete$').and.returnValue(hot('v', { v: false }));

    const emits = [];
    emsLicenseGuard.waitForCustomerClaim().subscribe(w => emits.push(w));

    expect(emits.length).toEqual(0);
  });

  it('should wait for can activate', async () => {
    const testFacade = TestBed.get(MepLicenseApi);
    spyOn(testFacade, 'clearSession').and.callFake(() => {});

    const expected$ = hot('d', { d: true });
    spyOn(emsLicenseGuard, 'waitForCustomerClaim').and.returnValue(expected$);

    expect(emsLicenseGuard.canActivate()).toBeObservable(expected$);
  });
});
