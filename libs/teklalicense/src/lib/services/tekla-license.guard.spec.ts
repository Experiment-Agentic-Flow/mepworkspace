import { TeklaLicenseApi, Customer } from '@hcworkspace/teklalicense';
import { TestBed, inject } from '@angular/core/testing';
import { TeklaLicenseGuard } from './tekla-license.guard';
import { hot, readFirst } from '@nrwl/nx/testing';
import { Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';

describe('TeklaLicenseGuard', () => {
  let gguard: TeklaLicenseGuard;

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
    loadAll() { },
    selectCustomer(id: string) { },
    get customerLoaded$() { return; },
    get selectedCustomer$() { return; },
    get customer$() { return; },
    get validationComplete$() { return; },
    get licenseValid$() { return; },
    get customerClaimAcquired$() { return; },
    get licenseLoaded$() { return; },
    getSession() { },
    get sessionAcquired$() { return; },
    clearSession() { }
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TeklaLicenseGuard,
        { provide: TeklaLicenseApi, useFactory: () => appApi },
        { provide: Router, useClass: RouterStub }
      ]
    });
    gguard = TestBed.get(TeklaLicenseGuard);
  });

  it('should ...', inject([TeklaLicenseGuard], (guard: TeklaLicenseGuard) => {
    expect(guard).toBeTruthy();
  }));


  it('should wait for session', async () => {
    const testFacade = TestBed.get(TeklaLicenseApi);

    spyOnProperty(testFacade, 'sessionAcquired$').and.returnValue(hot('ek', { e: false, k: true }));

    const expected$ = hot('-d', { d: true });

    expect(gguard.waitForSession()).toBeObservable(expected$);
  });

  it('should build a tree', async () => {
    const tree = await readFirst(gguard.buildTree());
    expect(tree).toBeTruthy();
  });

  it('should wait for validation', async () => {
    const testFacade = TestBed.get(TeklaLicenseApi);

    spyOnProperty(testFacade, 'validationComplete$').and.returnValue(hot('ek', { e: false, k: true }));
    spyOnProperty(testFacade, 'licenseValid$').and.returnValue(hot('kk', { e: false, k: true }));
    spyOnProperty(testFacade, 'customer$').and.returnValue(hot('kk', { e: null, k: customer }));
    spyOnProperty(testFacade, 'sessionAcquired$').and.returnValue(hot('kk', { k: false }));
    spyOn(testFacade, 'getSession').and.callFake(() => { });
    spyOn(gguard, 'waitForSession').and.returnValue(hot('dd', { d: true }))

    const expected$ = hot('-d', { d: true });
    expect(gguard.waitForActivation()).toBeObservable(expected$);
  });

  it('should allow to get session if license is invalid', async () => {
    const testFacade = TestBed.get(TeklaLicenseApi);

    spyOnProperty(testFacade, 'validationComplete$').and.returnValue(hot('ek', { e: false, k: true }));
    spyOnProperty(testFacade, 'licenseValid$').and.returnValue(hot('kk', { e: false, k: true }));
    spyOnProperty(testFacade, 'customer$').and.returnValue(hot('kk', { e: null, k: customer }));
    spyOnProperty(testFacade, 'sessionAcquired$').and.returnValue(hot('kk', { k: true }));
    spyOn(testFacade, 'getSession').and.callFake(() => { });
    spyOn(gguard, 'waitForSession').and.returnValue(hot('dd', { d: true }))

    const expected$ = hot('-d', { d: true });
    expect(gguard.waitForActivation()).toBeObservable(expected$);
  });

  it('should wait for customer claim', async () => {
    const testFacadeLicense = TestBed.get(TeklaLicenseApi);
    const testFacadeCustomer = TestBed.get(TeklaLicenseApi);

    spyOnProperty(testFacadeLicense, 'customerClaimAcquired$').and.returnValue(hot('ek', { e: false, k: true }));
    spyOnProperty(testFacadeLicense, 'licenseLoaded$').and.returnValue(hot('pp', { p: true }));
    spyOnProperty(testFacadeCustomer, 'customer$').and.returnValue(hot('mm', { m: customer }));
    spyOnProperty(testFacadeLicense, 'licenseValid$').and.returnValue(hot('pp', { p: true }));
    spyOn(gguard, 'waitForActivation').and.returnValue(hot('dd', { d: true }));

    const expected$ = hot('-d', { d: true });
    expect(gguard.waitForLicenseActivation()).toBeObservable(expected$);
  });

  it('should wait for can activate', async () => {
    const testFacade = TestBed.get(TeklaLicenseApi);
    spyOn(testFacade, 'clearSession').and.callFake(() => { });

    const expected$ = hot('d', { d: true });
    spyOn(gguard, 'waitForLicenseActivation').and.returnValue(expected$);

    expect(gguard.canActivate()).toBeObservable(expected$);
  })

});
