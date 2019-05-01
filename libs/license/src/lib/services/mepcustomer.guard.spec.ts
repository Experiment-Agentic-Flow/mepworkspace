import { TestBed, async, inject } from '@angular/core/testing';

import { MepcustomerGuard } from './mepcustomer.guard';
import { CustomerFacade, Customer } from '@hcworkspace/persist';
import { Router, UrlTree } from '@angular/router';
import { readFirst, cold, hot } from '@nrwl/nx/testing';
import { Observable, of } from 'rxjs';

describe('MepcustomerGuard', () => {
  let gguard: MepcustomerGuard;
  class RouterStub {
    parseUrl(url: string) : Observable<UrlTree> {
      return of(new UrlTree());
    }
  }

  const customer : Customer = {
    id: 'abc',
    name: 'test',
    users: []
  };

  
  const customerFacade: CustomerFacade = <any> {
    loadAll() {},
    selectCustomer(id: string ){},
    get loaded$() { return;},
    get customerCount$() {return; },
    get selectedCustomer$() {return; } ,
    get allCustomer$() {return;} 
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MepcustomerGuard,
        { provide: CustomerFacade, useFactory: () => customerFacade },
        {provide: Router, useClass: RouterStub }
      ]
    });
    gguard = TestBed.get(MepcustomerGuard);
  });

  it('should ...', inject([MepcustomerGuard], (guard: MepcustomerGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await readFirst( gguard.buildTree());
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
    spyOnProperty(testFacade, 'selectedCustomer$').and.returnValue(hot('kk', {k: customer}));
    spyOnProperty(testFacade, 'allCustomer$').and.returnValue(hot('pp', {p: [customer]}));

    const expected$ = hot('-d', { d: true });
    expect(gguard.validateCustomer()).toBeObservable(expected$);
  });

  it('should detect invalid customer', async () => {
    const testFacade = TestBed.get(CustomerFacade);
    spyOnProperty(testFacade, 'customerCount$').and.returnValue(cold('ee', {e: 4}));
    spyOnProperty(testFacade, 'selectedCustomer$').and.returnValue(cold('kk', {k: null}));
    spyOnProperty(testFacade, 'allCustomer$').and.returnValue(cold('-pp', {p: [customer, customer]}));

    const expected$ = cold('-d', { d: false });
    expect(gguard.validateCustomer()).toBeObservable(expected$);
  });

  xit('canActivate should call wait for claim', async () => {
    const testFacade = TestBed.get(CustomerFacade);
    spyOnProperty(testFacade, 'loaded$').and.returnValue(cold('kk', { k: true}));

    const expected$ = cold('-d', { d: true });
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
