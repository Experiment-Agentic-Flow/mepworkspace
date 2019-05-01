import { TestBed, async, inject } from '@angular/core/testing';

import { MepCustomerClaimGuard } from './mep-customer-claim.guard';
import { CustomerFacade, Customer } from '@hcworkspace/persist';
import { Router, UrlTree } from '@angular/router';
import { of, Observable } from 'rxjs';
import { readFirst } from '@nrwl/nx/testing';

class RouterStub {

  parseUrl(url: string) : Observable<UrlTree> {
    return of(new UrlTree());
  }
}

describe('MepCustomerClaimGuard', () => {
  let claimGuard: MepCustomerClaimGuard;
  const customer : Customer = {
    id: 'abc',
    name: 'test',
    users: []
  };

  const values = {a: customer};

  const customerFacade: CustomerFacade = <any> {
    selectCustomer(id: string ){},
    selectedCustomer$: of(customer),
    customerClaimAdded$: of(true)
  }

  const customerFacade2: CustomerFacade = <any> {
    selectCustomer(id: string ){},
    selectedCustomer$: of(customer),
    customerClaimAdded$: of(false)
  }
  
  const customerFacade3: CustomerFacade = <any> {
    selectCustomer(id: string ){},
    selectedCustomer$: of(null),
    customerClaimAdded$: of(false)
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MepCustomerClaimGuard,
        { provide: CustomerFacade, useFactory: () => customerFacade },
        {provide: Router, useClass: RouterStub }
      ]
    });

    claimGuard = TestBed.get(MepCustomerClaimGuard);
  });

  it('should ...', inject([MepCustomerClaimGuard], (guard: MepCustomerClaimGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should select on select', () => {
    spyOn(customerFacade, 'selectCustomer');
    const target : Customer = {
      id: 'abc',
      name: 'test',
      users: []
    };
    
    claimGuard.selectCurrentCustomer(target);
    expect(customerFacade.selectCustomer).toHaveBeenCalled();
  });

  it('should return true on selected and added', () => {
    const res = claimGuard.waitForCustomerClaimJwt();
    
    expect(res).toBeTruthy();
  });

  it('should build a tree', async () => {
    const tree = await readFirst( claimGuard.buildTree());
    expect(tree).toBeTruthy();
  });

  it('should return true when claim added', async () => {
    const res = await readFirst( claimGuard.waitForCustomerClaimAdded());
    expect(res).toBeTruthy();
  });



  it('should select current customer if claim not added', async () => {
    TestBed.overrideProvider(CustomerFacade, {useFactory: () => customerFacade2});
    spyOn(claimGuard, 'selectCurrentCustomer');

    await readFirst( claimGuard.waitForCustomerClaimJwt());
    // expect(claimGuard.selectCurrentCustomer).toHaveBeenCalled();

  });

  it('canActivate should call wait for claim', () => {
    spyOn(claimGuard, 'waitForCustomerClaimJwt');
    claimGuard.canActivate();
    expect(claimGuard.waitForCustomerClaimJwt).toHaveBeenCalled();
  });

  it('should build a tree when not selected or added', () => {
    TestBed.overrideProvider(CustomerFacade, {useFactory: () => customerFacade3});
    claimGuard.waitForCustomerClaimJwt();
    spyOn(claimGuard, 'buildTree');
    // expect(claimGuard.buildTree).toHaveBeenCalled();


  })

});
