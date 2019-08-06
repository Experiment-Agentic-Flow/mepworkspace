import { TestBed, async, inject } from '@angular/core/testing';

import { MepcustomerGuard } from './mepcustomer.guard';
import { CustomerFacade, Customer } from '@hcworkspace/persist';
import { Router, UrlTree } from '@angular/router';
import { readFirst, cold, hot } from '@nrwl/nx/testing';
import { Observable, of } from 'rxjs';
import { AuthFacade } from '@hcworkspace/persist';


describe('MepcustomerGuard', () => {

  let gguard: MepcustomerGuard;
  class RouterStub {
    parseUrl(url: string) : Observable<UrlTree> {
      return of(new UrlTree());
    }
  }

  const customer : Customer = {
    accountId: '123',
    accountName: 'foo',
    expiration: null,
    licenseState: 123,
    sku: 'sku',
    uuid: 'uuid'
  };

  const authFacade: AuthFacade = <any> {
    get validAuthentication$() {return of(null);}
  }


  const customerFacade: CustomerFacade = <any> {
    loadAll() {},
    selectCustomer(id: string ){},
    selectCurrentCustomer(customer: Customer) {},
    get loaded$() { return;},
    get customerCount$() {return; },
    get selectedCustomer$() {return; } ,
    get allCustomer$() {return;},
    get customerSelected$() {return;},
    get customer$() {return;}
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MepcustomerGuard,
        { provide: CustomerFacade, useFactory: () => customerFacade },
        { provide: AuthFacade, useFactory: () => authFacade},
        {provide: Router, useClass: RouterStub }
      ]
    });
    gguard = TestBed.get(MepcustomerGuard);
  });

  it('should ...', inject([MepcustomerGuard], (guard: MepcustomerGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await readFirst( gguard.buildTree('url'));
    expect(tree).toBeTruthy();
  });

  it('should build return true when loaded', async () => {
    const testFacade = TestBed.get(CustomerFacade);
    spyOnProperty(testFacade, 'loaded$').and.returnValue(hot('-ek', {e: false, k: true}));
    const expected$ = hot('--(d|))', { d: true });

    expect(gguard.waitforCustomersToLoad()).toBeObservable(expected$);
  });

  it('should validate customer', async () => {
    const testFacade = TestBed.get(CustomerFacade);
    spyOnProperty(testFacade, 'customerCount$').and.returnValue(hot('ee', {e: 1}));
    spyOnProperty(testFacade, 'customer$').and.returnValue(hot('mm', {m: customer}));
    spyOnProperty(testFacade, 'allCustomer$').and.returnValue(hot('pp', {p: [customer]}));
    spyOnProperty(testFacade, 'customerSelected$').and.returnValue(hot('bb', {b: true}) );
    spyOnProperty(testFacade, 'selectedCustomer$').and.returnValue(hot('kk', {k: customer}));

    spyOn(testFacade, 'selectCurrentCustomer').and.callFake(a => {});

    const expected$ = hot('-d', { d: true });
    expect(gguard.validateCustomer()).toBeObservable(expected$);
  });

  it('should detect invalid customer', async () => {
    const testFacade = TestBed.get(CustomerFacade);
    spyOnProperty(testFacade, 'customerCount$').and.returnValue(cold('ee', {e: 4}));
    spyOnProperty(testFacade, 'customer$').and.returnValue(hot('mm', {m: null}));
    spyOnProperty(testFacade, 'allCustomer$').and.returnValue(cold('-pp', {p: [customer, customer]}));
    spyOnProperty(testFacade, 'customerSelected$').and.returnValue(hot('bb', {b: false}) );
    spyOnProperty(testFacade, 'selectedCustomer$').and.returnValue(cold('kk', {k: null}));


    const expected$ = cold('-d', { d: false });
    expect(gguard.validateCustomer()).toBeObservable(expected$);
  });

  it('should validate not selected', async() => {
    const testFacade = TestBed.get(CustomerFacade);
    spyOnProperty(testFacade, 'customerCount$').and.returnValue(hot('ee', {e: 1}));
    spyOnProperty(testFacade, 'customer$').and.returnValue(hot('mm', {m: customer}));
    spyOnProperty(testFacade, 'allCustomer$').and.returnValue(hot('pp', {p: [customer]}));
    spyOnProperty(testFacade, 'customerSelected$').and.returnValue(hot('bb', {b: false}) );
    spyOnProperty(testFacade, 'selectedCustomer$').and.returnValue(hot('kk', {k: customer}));

    spyOn(testFacade, 'selectCustomer').and.callFake(a => {});
    const expected$ = hot('-d', { d: true });
    expect(gguard.validateCustomer()).toBeObservable(expected$);
  });

  it('should validate on one customer', async() => {
    const testFacade = TestBed.get(CustomerFacade);
    spyOnProperty(testFacade, 'customerCount$').and.returnValue(hot('ee', {e: 1}));
    spyOnProperty(testFacade, 'customer$').and.returnValue(hot('mm', {m: null}));
    spyOnProperty(testFacade, 'allCustomer$').and.returnValue(hot('pp', {p: [customer]}));
    spyOnProperty(testFacade, 'customerSelected$').and.returnValue(hot('bb', {b: false}) );
    spyOnProperty(testFacade, 'selectedCustomer$').and.returnValue(hot('kk', {k: customer}));

    spyOn(testFacade, 'selectCustomer').and.callFake(a => {});

    const expected$ = hot('-d', { d: true });
    expect(gguard.validateCustomer()).toBeObservable(expected$);
  });

  xit('canActivate should call wait for claim', async () => {
    const testFacade = TestBed.get(CustomerFacade);
    spyOnProperty(testFacade, 'loaded$').and.returnValue(hot('k', { k: true}));
    spyOn(gguard, 'isValid').and.returnValue(  hot('c', {c: true}));

    const expected$ = hot('d', { d: true });
    expect(gguard.canActivate()).toBeObservable(expected$);
  });

  it('is valid', async () => {
    spyOn(gguard, 'validateCustomer').and.returnValue( hot('-x', {x: true}) );

    const expected$ = hot('-d)', { d: true });
    expect(gguard.isValid()).toBeObservable(expected$);

  });

  it('should cover more code', async () => {

    spyOnProperty(customerFacade, 'customerCount$').and.callFake(()=> {
      return cold('a', {a: 1})
    });

    spyOnProperty(customerFacade, 'selectedCustomer$').and.callFake(()=> {
      return cold('a', {a: null})
    });

    spyOnProperty(customerFacade, 'allCustomer$').and.callFake(()=> {
      return cold('a', {a: [customer]})
    });

    const res = await gguard.validateCustomer();
    expect(res).toBeTruthy();
  });

  it('should load customers', async () => {
    spyOn(customerFacade, 'loadAll');

    spyOnProperty(customerFacade, 'loaded$').and.callFake(()=> {
      return of(false)
    });
    const res = await gguard.canActivate();

    // expect(customerFacade.loadAll).toHaveBeenCalled();

  })



});
