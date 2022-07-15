import { TestBed, inject } from '@angular/core/testing';
import { CustomerGuard } from './customer.guard';
import { Router, UrlTree } from '@angular/router';
import { readFirst, cold, hot } from '@nrwl/angular/testing';
import { Observable, of } from 'rxjs';
import { LicenseApi, Customer } from '@hcworkspace/ecui/meplicense';

describe('TeklaCustomerGuard', () => {
  let gguard: CustomerGuard;

  class RouterStub {
    parseUrl(url: string): Observable<UrlTree> {
      return of(new UrlTree());
    }
  }

  const customer: Customer = {
    id: '11',
    name: 'test',
    ebsAccountNumber: '',
    licenseType: 'emsNamed'
  };

  const appApi: LicenseApi = <any>{
    get validAuthentication$() { return of(null); },
    customerLoadAll() { },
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
      providers: [CustomerGuard,
        { provide: LicenseApi, useFactory: () => appApi },
        { provide: Router, useClass: RouterStub }
      ]
    });
    gguard = TestBed.get(CustomerGuard);
  });

  it('should ...', inject([CustomerGuard], (guard: CustomerGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await readFirst(gguard.buildTree('url'));
    expect(tree).toBeTruthy();
  });

  it('should build return true when loaded', async () => {
    const testFacade = TestBed.get(LicenseApi);
    spyOnProperty(testFacade, 'customerLoaded$').and.returnValue(hot('-ek', { e: false, k: true }) as Observable<boolean>);
    const expected$ = hot('--(d|))', { d: true });

    expect(gguard.waitforCustomersToLoad()).toBeObservable(expected$);
  });

  it('canActivate should call wait for claim', async () => {
    const testFacade = TestBed.get(LicenseApi);
    spyOnProperty(testFacade, 'validAuthentication$').and.returnValue(hot('b', { b: true }) as Observable<boolean>);
    spyOnProperty(testFacade, 'customerLoaded$').and.returnValue(hot('k', { k: true }) as Observable<boolean>);
    spyOn(gguard, 'isCustomerValid').and.returnValue(hot('c', { c: true }) as Observable<boolean>);

    const expected$ = hot('d', { d: true });
    expect(gguard.canActivate()).toBeObservable(expected$);
  });
});
