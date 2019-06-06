import { TestBed, async, inject } from '@angular/core/testing';

import { MepEmsLicenseGuard } from './mep-ems-license.guard';
import { CustomerFacade, LicenseFacade, AuthFacade, Customer } from '@hcworkspace/persist';
import { hot } from '@nrwl/nx/testing';

describe('MepEmsLicenseGuard', () => {
  let gguard: MepEmsLicenseGuard;

  const customer : Customer = {
    accountId: '123',
    accountName: 'foo',
    expiration: null,
    licenseState: 123,
    sku: 'sku',
    uuid: 'uuid'
  };


  const customerFacade: CustomerFacade = <any> {
    loadAll() {},
    selectCustomer(id: string ){},
    get loaded$() { return;},
    get customerCount$() {return; },
    get selectedCustomer$() {return; } ,
    get allCustomer$() {return;},
    get customer$() {return;}
  }

  const licenseFacade: LicenseFacade = <any> {
    checkout(sku: string) {},
    validate() {},
    get licenseCheckedOut$() {return;},
    get validationComplete$() {return;},
    get licenseValid$() {return;},
    get customerClaimAcquired$() {return;},

  }

  const authFacade: AuthFacade = <any> {
    getSession() {},
    get sessionAcquired$() {return;}
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MepEmsLicenseGuard,
        { provide: CustomerFacade, useFactory: () => customerFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: AuthFacade, useFactory: () => authFacade}
      ]
    });
    gguard = TestBed.get(MepEmsLicenseGuard);
  });

  it('should ...', inject([MepEmsLicenseGuard], (guard: MepEmsLicenseGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should wait for session', async () => {
    const testFacade = TestBed.get(AuthFacade);
    spyOnProperty(testFacade, 'sessionAcquired$').and.returnValue(hot('ek', {e: false, k: true}) );
    const expected$ = hot('-d', { d: true });
    expect(gguard.waitForSession()).toBeObservable(expected$);
  } );

  it('should wait for checkout', async() => {
    const authStub = TestBed.get(AuthFacade);
    const licenseStub = TestBed.get(LicenseFacade);
    spyOnProperty(licenseStub, 'licenseCheckedOut$').and.returnValue( hot('k', {e: false, k: true}) );
    spyOn(authStub, 'getSession').and.callFake( () => {});

    const expected$ = hot('d', { d: true });
    spyOn(gguard, 'waitForSession').and.returnValue( expected$)
    expect(gguard.waitForCheckout()).toBeObservable(expected$);
  });

  xit('should wait for validation', async() => {
    const licenseStub = TestBed.get(LicenseFacade);
    const customerStub = TestBed.get(CustomerFacade);

    spyOnProperty(licenseStub, 'validationComplete$').and.returnValue( hot('k', {e: false, k: true})  );
    spyOnProperty(licenseStub, 'licenseValid$').and.returnValue( hot('k', {e: false, k: true})  );
    spyOnProperty(customerStub, 'customer$').and.returnValue( hot('k', {e: null, k: customer})  );
    // spyOn(licenseStub, 'checkout').and.callFake(a => {});

    const expected$ = hot('d', { d: true });
     spyOn(gguard, 'waitForSession').and.returnValue( hot('dd', { d: true } ))
    // spyOn(gguard, 'waitForCheckout').and.returnValue(hot('d', { d: true } ));

    expect(gguard.waitForValidation()).toBeObservable(expected$);
  });


  it('should wait for customer claim', async() => {
    const licenseStub = TestBed.get(LicenseFacade);
    spyOnProperty(licenseStub, 'customerClaimAcquired$').and.returnValue( hot('k', { k: true})  );
    spyOn(licenseStub, 'validate').and.callFake( () => {})

    const expected$ = hot('d', { d: true });
    spyOn(gguard, 'waitForValidation').and.returnValue(expected$);
    expect(gguard.waitForCustomerClaim()).toBeObservable(expected$);
  });

  it('should wait for can activate', async() => {
    const expected$ = hot('d', { d: true });
    spyOn(gguard, 'waitForCustomerClaim').and.returnValue(expected$);
    expect(gguard.waitForCustomerClaim()).toBeObservable(expected$);
  })

});
