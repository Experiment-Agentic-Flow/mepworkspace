import { MepLicenseApi } from '@hcworkspace/meplicense';
import { TestBed, inject } from '@angular/core/testing';
import { MepEmsLicenseGuard } from './mep-ems-license.guard';
import {  Customer } from './../models/customer-model';
import { hot, readFirst } from '@nrwl/nx/testing';
import { Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';

describe('MepEmsLicenseGuard', () => {
  let gguard: MepEmsLicenseGuard;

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


  const appApi: MepLicenseApi = <any> {
    loadAll() {},
    selectCustomer(id: string ){},
    get loaded$() { return;},
    get customerCount$() {return; },
    get selectedCustomer$() {return; },
    get allCustomer$() {return;},
    get customer$() {return;},
    checkout(sku: string) {},
    validate() {},
    get licenseCheckedOut$() {return;},
    get validationComplete$() {return;},
    get licenseValid$() {return;},
    get customerClaimAcquired$() {return;},
    get licenseLoaded$() {return;},
    fetchFeatureFlags() {},
    get featureFlagsAcquired$() {return;},
    getSession() {},
    get sessionAcquired$() {return;},
    clearSession() {}

  }


  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MepEmsLicenseGuard,
        { provide: MepLicenseApi, useFactory: () => appApi }, 
        { provide: Router, useClass: RouterStub }
      ]
    });
    gguard = TestBed.get(MepEmsLicenseGuard);
  });

  it('should ...', inject([MepEmsLicenseGuard], (guard: MepEmsLicenseGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should wait for flags', async () => {
    const testFacade = TestBed.get(MepLicenseApi);
    spyOnProperty(testFacade, 'featureFlagsAcquired$').and.returnValue( hot('ek', {e: false, k: true})  );

    const expected$ = hot('-d', { d: true });
    expect(gguard.waitForFlags()).toBeObservable(expected$);
  });

  it('should wait for session', async () => {
    const testFacade = TestBed.get(MepLicenseApi);

    spyOnProperty(testFacade, 'sessionAcquired$').and.returnValue(hot('ek', {e: false, k: true}) );
    spyOn(testFacade, 'fetchFeatureFlags').and.callFake( () => {});
    
    const expected$ = hot('-d', { d: true });

    spyOn(gguard, 'waitForFlags').and.returnValue( expected$ );

    expect(gguard.waitForSession()).toBeObservable(expected$);
  } );

  it('should wait for checkout', async() => {
    const testFacade = TestBed.get(MepLicenseApi);
    
    spyOnProperty(testFacade, 'licenseCheckedOut$').and.returnValue( hot('k', {e: false, k: true}) );
    spyOn(testFacade, 'getSession').and.callFake( () => {});

    const expected$ = hot('d', { d: true });
    spyOn(gguard, 'waitForSession').and.returnValue( expected$)
    expect(gguard.waitForCheckout()).toBeObservable(expected$);
  });

  it('should build a tree', async () => {
    const tree = await readFirst( gguard.buildTree());
    expect(tree).toBeTruthy();
  });

  it('should wait for validation', async() => {
    const testFacade = TestBed.get(MepLicenseApi);

    spyOnProperty(testFacade, 'validationComplete$').and.returnValue( hot('ek', {e: false, k: true})  );
    spyOnProperty(testFacade, 'licenseValid$').and.returnValue( hot('kk', {e: false, k: true})  );
    spyOnProperty(testFacade, 'customer$').and.returnValue( hot('kk', {e: null, k: customer})  );
    spyOn(testFacade, 'getSession').and.callFake( () => {});
    spyOn(gguard, 'waitForSession').and.returnValue( hot('dd', { d: true } ))

    const expected$ = hot('-d', { d: true });
    expect(gguard.waitForValidation()).toBeObservable(expected$);
  });

  it('should wait for customer claim', async() => {
    const testFacadeLicense = TestBed.get(MepLicenseApi);
    const testFacadeCustomer = TestBed.get(MepLicenseApi);

    spyOnProperty(testFacadeLicense, 'customerClaimAcquired$').and.returnValue( hot('ek', {e: false, k: true})   );
    spyOnProperty(testFacadeLicense, 'licenseLoaded$').and.returnValue( hot('pp', {p: true}) );
    spyOnProperty(testFacadeCustomer, 'customer$').and.returnValue( hot('mm', {m: customer})  );
    spyOn(testFacadeLicense, 'validate').and.callFake( () => {})
    spyOn(gguard, 'waitForValidation').and.returnValue( hot('dd', { d: true }) );

    const expected$ = hot('-d', { d: true });
    expect(gguard.waitForCustomerClaim()).toBeObservable(expected$);
  });

  it('should wait for customer claim and check out a license', async() => {
    const testFacade = TestBed.get(MepLicenseApi);

    spyOnProperty(testFacade, 'customerClaimAcquired$').and.returnValue( hot('ek', {e: false, k: true})   );
    spyOnProperty(testFacade, 'licenseLoaded$').and.returnValue( hot('pp', {p: false}) );
    spyOnProperty(testFacade, 'customer$').and.returnValue( hot('mm', {m: customer})  );
    spyOn(testFacade, 'checkout').and.callFake( (a) => {})
    spyOn(gguard, 'waitForCheckout').and.returnValue( hot('dd', { d: true }) );

    const expected$ = hot('-d', { d: true });
    expect(gguard.waitForCustomerClaim()).toBeObservable(expected$);
  });


  it('should wait for can activate', async() => {
    const testFacade = TestBed.get(MepLicenseApi);
    spyOn(testFacade, 'clearSession').and.callFake( () => {});

    const expected$ = hot('d', { d: true });
    spyOn(gguard, 'waitForCustomerClaim').and.returnValue(expected$);
    
    expect(gguard.canActivate() ).toBeObservable(expected$);
  })

});
