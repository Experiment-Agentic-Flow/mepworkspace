import { TestBed, inject } from '@angular/core/testing';
import { TeklaCustomerGuard } from './teklacustomer.guard';
import { Router, UrlTree } from '@angular/router';
import { readFirst, cold, hot } from '@nrwl/nx/testing';
import { Observable, of } from 'rxjs';
import { TeklaLicenseApi, Customer } from '@hcworkspace/teklalicense';

describe('TeklaCustomerGuard', () => {
  let gguard: TeklaCustomerGuard;

  class RouterStub {
    parseUrl(url: string): Observable<UrlTree> {
      return of(new UrlTree());
    }
  }

  const customer: Customer = {
    profile_id: '11',
    person_id: '12',
    organization_id: '123',
    organization_name: 'test',
    profile_status: 'CanUseTeklaServices',
    profile_trimbleId: '123-ab4234-21'
  };

  const appApi: TeklaLicenseApi = <any>{
    get validAuthentication$() { return of(null); },
    customerLoadAll() { },
    addCustomerClaim(customer: Customer) { },
    get customerLoaded$() { return; },
    get customerCount$() { return; },
    get selectedCustomer$() { return; },
    get allCustomer$() { return; },
    get licenseLoaded$() { return; },
    get customer$() { return; },
    get customerClaimAcquired$() { return; }
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TeklaCustomerGuard,
        { provide: TeklaLicenseApi, useFactory: () => appApi },
        { provide: Router, useClass: RouterStub }
      ]
    });
    gguard = TestBed.get(TeklaCustomerGuard);
  });

  it('should ...', inject([TeklaCustomerGuard], (guard: TeklaCustomerGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await readFirst(gguard.buildTree('url'));
    expect(tree).toBeTruthy();
  });

  it('should build return true when loaded', async () => {
    const testFacade = TestBed.get(TeklaLicenseApi);
    spyOnProperty(testFacade, 'customerLoaded$').and.returnValue(hot('-ek', { e: false, k: true }));
    const expected$ = hot('--(d|))', { d: true });

    expect(gguard.waitforCustomersToLoad()).toBeObservable(expected$);
  });

  it('should acquire customer', async () => {
    const testFacade = TestBed.get(TeklaLicenseApi);
    spyOnProperty(testFacade, 'customer$').and.returnValue(hot('mm', { m: customer }));
    spyOnProperty(testFacade, 'customerClaimAcquired$').and.returnValue(hot('bb', { b: true }));

    const expected$ = hot('-d', { d: true });
    expect(gguard.acquireCustomerClaim()).toBeObservable(expected$);
  });

  it('should detect not acquire customer', async () => {
    const testFacade = TestBed.get(TeklaLicenseApi);
    spyOnProperty(testFacade, 'customer$').and.returnValue(hot('mm', { m: null }));
    spyOnProperty(testFacade, 'customerClaimAcquired$').and.returnValue(hot('bb', { b: false }));

    const expected$ = cold('-d', { d: false });
    expect(gguard.acquireCustomerClaim()).toBeObservable(expected$);
  });

  it('should validate on one customer', async () => {
    const testFacade = TestBed.get(TeklaLicenseApi);
    spyOnProperty(testFacade, 'customer$').and.returnValue(hot('mm', { m: null }));
    spyOnProperty(testFacade, 'customerClaimAcquired$').and.returnValue(hot('bb', { b: true }));

    const expected$ = hot('-d', { d: true });
    expect(gguard.acquireCustomerClaim()).toBeObservable(expected$);
  });

  it('canActivate should call wait for claim', async () => {
    const testFacade = TestBed.get(TeklaLicenseApi);
    spyOnProperty(testFacade, 'validAuthentication$').and.returnValue(hot('b', { b: true }));
    spyOnProperty(testFacade, 'customerLoaded$').and.returnValue(hot('k', { k: true }));
    spyOn(gguard, 'isCustomerValid').and.returnValue(hot('c', { c: true }));

    const expected$ = hot('d', { d: true });
    expect(gguard.canActivate()).toBeObservable(expected$);
  });

  it('is acquire', async () => {
    spyOn(gguard, 'acquireCustomerClaim').and.returnValue(hot('-x', { x: true }));

    const expected$ = hot('-d)', { d: true });
    expect(gguard.isAcquire()).toBeObservable(expected$);
  });
});
