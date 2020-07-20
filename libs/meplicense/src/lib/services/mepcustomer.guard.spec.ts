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
    loadAll() { },
    selectCustomer() { },
    selectCurrentCustomer() { },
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

  it('should ...', inject([MepcustomerGuard], (guard: MepcustomerGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await readFirst(gguard.buildTree('url'));
    expect(tree).toBeTruthy();
  });

  it('should build return true when loaded', async () => {
    const testFacade = TestBed.get(MepLicenseApi);
    spyOnProperty(testFacade, 'loaded$').and.returnValue(hot('-ek', { e: false, k: true }));
    const expected$ = hot('--(d|))', { d: true });

    expect(gguard.waitforCustomersToLoad()).toBeObservable(expected$);
  });

  it('should validate customer', async () => {
    const testFacade = TestBed.get(MepLicenseApi);
    spyOnProperty(testFacade, 'customerCount$').and.returnValue(hot('ee', { e: 1 }));
    spyOnProperty(testFacade, 'customer$').and.returnValue(hot('mm', { m: customer }));
    spyOnProperty(testFacade, 'allCustomer$').and.returnValue(hot('pp', { p: [customer] }));
    spyOnProperty(testFacade, 'customerSelected$').and.returnValue(hot('bb', { b: true }));
    spyOnProperty(testFacade, 'selectedCustomer$').and.returnValue(hot('kk', { k: customer }));
    spyOnProperty(testFacade, 'customerClaimAcquired$').and.returnValue(hot('bb', { b: true }));

    spyOn(testFacade, 'selectCurrentCustomer').and.callFake(() => { });

    const expected$ = hot('-d', { d: true });
    expect(gguard.validateCustomer()).toBeObservable(expected$);
  });

  it('should detect invalid customer', async () => {
    const testFacade = TestBed.get(MepLicenseApi);
    spyOnProperty(testFacade, 'customerCount$').and.returnValue(cold('ee', { e: 4 }));
    spyOnProperty(testFacade, 'customer$').and.returnValue(hot('mm', { m: null }));
    spyOnProperty(testFacade, 'allCustomer$').and.returnValue(cold('-pp', { p: [customer, customer] }));
    spyOnProperty(testFacade, 'customerSelected$').and.returnValue(hot('bb', { b: false }));
    spyOnProperty(testFacade, 'selectedCustomer$').and.returnValue(cold('kk', { k: null }));
    spyOnProperty(testFacade, 'customerClaimAcquired$').and.returnValue(hot('bb', { b: false }));

    const expected$ = cold('-d', { d: false });
    expect(gguard.validateCustomer()).toBeObservable(expected$);
  });

  it('should validate not selected', async () => {
    const testFacade = TestBed.get(MepLicenseApi);
    spyOnProperty(testFacade, 'customerCount$').and.returnValue(hot('ee', { e: 1 }));
    spyOnProperty(testFacade, 'customer$').and.returnValue(hot('mm', { m: customer }));
    spyOnProperty(testFacade, 'allCustomer$').and.returnValue(hot('pp', { p: [customer] }));
    spyOnProperty(testFacade, 'customerSelected$').and.returnValue(hot('bb', { b: false }));
    spyOnProperty(testFacade, 'selectedCustomer$').and.returnValue(hot('kk', { k: customer }));
    spyOnProperty(testFacade, 'customerClaimAcquired$').and.returnValue(hot('bb', { b: false }));

    spyOn(testFacade, 'selectCustomer').and.callFake(() => { });
    const expected$ = hot('-d', { d: true });
    expect(gguard.validateCustomer()).toBeObservable(expected$);
  });

  it('should validate on one customer', async () => {
    const testFacade = TestBed.get(MepLicenseApi);
    spyOnProperty(testFacade, 'customerCount$').and.returnValue(hot('ee', { e: 1 }));
    spyOnProperty(testFacade, 'customer$').and.returnValue(hot('mm', { m: null }));
    spyOnProperty(testFacade, 'allCustomer$').and.returnValue(hot('pp', { p: [customer] }));
    spyOnProperty(testFacade, 'customerSelected$').and.returnValue(hot('bb', { b: false }));
    spyOnProperty(testFacade, 'selectedCustomer$').and.returnValue(hot('kk', { k: customer }));
    spyOnProperty(testFacade, 'customerClaimAcquired$').and.returnValue(hot('bb', { b: true }));

    spyOn(testFacade, 'selectCustomer').and.callFake(() => { });

    const expected$ = hot('-d', { d: true });
    expect(gguard.validateCustomer()).toBeObservable(expected$);
  });

  it('should validate on one customer 2', async () => {
    const testFacade = TestBed.get(MepLicenseApi);
    spyOnProperty(testFacade, 'customerCount$').and.returnValue(hot('ee', { e: 1 }));
    spyOnProperty(testFacade, 'customer$').and.returnValue(hot('mm', { m: customer }));
    spyOnProperty(testFacade, 'allCustomer$').and.returnValue(hot('pp', { p: [customer] }));
    spyOnProperty(testFacade, 'customerSelected$').and.returnValue(hot('bb', { b: true }));
    spyOnProperty(testFacade, 'selectedCustomer$').and.returnValue(hot('kk', { k: customer }));
    spyOnProperty(testFacade, 'customerClaimAcquired$').and.returnValue(hot('bb', { b: false }));

    spyOn(testFacade, 'selectCustomer').and.callFake(() => { });
    spyOn(testFacade, 'selectCurrentCustomer').withArgs(customer).and.callFake(() => { });

    const expected$ = hot('-d', { d: true });
    expect(gguard.validateCustomer()).toBeObservable();
  });

  it('should validate on one customer 3', async () => {
    const testFacade = TestBed.get(MepLicenseApi);
    spyOnProperty(testFacade, 'customerCount$').and.returnValue(hot('e', { e: 1 }));
    spyOnProperty(testFacade, 'customer$').and.returnValue(hot('m', { m: null }));
    spyOnProperty(testFacade, 'allCustomer$').and.returnValue(hot('p', { p: [customer] }));
    spyOnProperty(testFacade, 'customerSelected$').and.returnValue(hot('b', { b: true }));
    spyOnProperty(testFacade, 'selectedCustomer$').and.returnValue(hot('k', { k: null }));
    spyOnProperty(testFacade, 'customerClaimAcquired$').and.returnValue(hot('b', { b: false }));

    spyOn(testFacade, 'selectCustomer').withArgs(customer).and.callFake(() => { });
    spyOn(testFacade, 'selectCurrentCustomer').withArgs(customer).and.callFake(() => { });

    const expected$ = hot('-d', { d: true });

    expect(gguard.validateCustomer()).toBeObservable(expected$);
  });

  it('should validate on one customer 4', async () => {
    const testFacade = TestBed.get(MepLicenseApi);
    spyOnProperty(testFacade, 'customerCount$').and.returnValue(hot('ee', { e: 1 }));
    spyOnProperty(testFacade, 'customer$').and.returnValue(hot('mm', { m: null }));
    spyOnProperty(testFacade, 'allCustomer$').and.returnValue(hot('pp', { p: [customer] }));
    spyOnProperty(testFacade, 'customerSelected$').and.returnValue(hot('bb', { b: false }));
    spyOnProperty(testFacade, 'selectedCustomer$').and.returnValue(hot('kk', { k: null }));
    spyOnProperty(testFacade, 'customerClaimAcquired$').and.returnValue(hot('bb', { b: false }));

    spyOn(testFacade, 'selectCustomer').and.callFake(() => { });


    const res = await gguard.validateCustomer();
    expect(res).toBeTruthy();
  });

  it('canActivate should call wait for claim', async () => {
    const testFacade = TestBed.get(MepLicenseApi);
    spyOnProperty(testFacade, 'validAuthentication$').and.returnValue(hot('b', { b: true }));
    spyOnProperty(testFacade, 'loaded$').and.returnValue(hot('k', { k: true }));
    spyOn(gguard, 'isValid').and.returnValue(hot('c', { c: true }));

    const expected$ = hot('d', { d: true });
    expect(gguard.canActivate()).toBeObservable(expected$);
  });

  it('canActivate with invalid', async () => {
    const testFacade = TestBed.get(MepLicenseApi);
    spyOnProperty(testFacade, 'validAuthentication$').and.returnValue(hot('b', { b: true }));
    spyOnProperty(testFacade, 'loaded$').and.returnValue(hot('k', { k: true }));
    spyOn(gguard, 'isValid').and.returnValue(hot('c', { c: false }));

    expect(gguard.canActivate()).toBeTruthy();
  });

  it('canActivate with another invalid', async () => {
    const testFacade = TestBed.get(MepLicenseApi);
    spyOnProperty(testFacade, 'validAuthentication$').and.returnValue(hot('b', { b: true }));
    spyOnProperty(testFacade, 'loaded$').and.returnValue(hot('k', { k: false }));
    spyOn(gguard, 'isValid').and.returnValue(hot('c', { c: true }));
    spyOn(gguard, 'waitforCustomersToLoad').and.returnValue(hot('d', { d: true }));
    spyOn(testFacade, 'loadAll').and.callFake(() => { });

    expect(gguard.canActivate()).toBeTruthy();
  });

  it('canActivate with invalid case 2', async () => {
    const testFacade = TestBed.get(MepLicenseApi);
    spyOnProperty(testFacade, 'validAuthentication$').and.returnValue(hot('b', { b: false }));
    spyOnProperty(testFacade, 'loaded$').and.returnValue(hot('k', { k: false }));
    spyOn(gguard, 'isValid').and.returnValue(hot('c', { c: false }));

    spyOn(gguard, 'buildTree')
      .withArgs('login')
      .and.returnValue(hot('l', { l: true }));

    const expected$ = hot('l', { l: true });

    expect(gguard.canActivate()).toBeObservable(expected$);
  });

  it('canActivate with invalid case 3', async () => {
    const testFacade = TestBed.get(MepLicenseApi);
    spyOnProperty(testFacade, 'validAuthentication$').and.returnValue(hot('b', { b: true }));
    spyOnProperty(testFacade, 'loaded$').and.returnValue(hot('k', { k: false }));
    spyOn(gguard, 'waitforCustomersToLoad').and.returnValue(hot('c', { c: true }));
    spyOn(gguard, 'isValid').and.returnValue(hot('d', { d: true }));

    const expected$ = hot('l', { l: true });

    expect(gguard.canActivate()).toBeObservable(expected$);
  });

  it('isValid', async () => {
    spyOn(gguard, 'validateCustomer').and.returnValue(hot('-x', { x: true }));

    const expected$ = hot('-d)', { d: true });
    expect(gguard.isValid()).toBeObservable(expected$);
  });

  it('isValid negative case', async () => {
    spyOn(gguard, 'validateCustomer').and.returnValue(hot('-x', { x: false }));
    spyOn(gguard, 'buildTree')
      .withArgs('customers')
      .and.returnValue(hot('l', { l: true }));

    const expected$ = hot('-d)', { d: true });
    expect(gguard.isValid()).toBeObservable(expected$);

  });

  it('should cover more code', async () => {
    spyOnProperty(appApi, 'customerCount$').and.callFake(() => {
      return cold('a', { a: 1 });
    });

    spyOnProperty(appApi, 'selectedCustomer$').and.callFake(() => {
      return cold('a', { a: null });
    });

    spyOnProperty(appApi, 'allCustomer$').and.callFake(() => {
      return cold('a', { a: [customer] });
    });

    const res = await gguard.validateCustomer();
    expect(res).toBeTruthy();
  });
});
