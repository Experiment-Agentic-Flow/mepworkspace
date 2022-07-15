import { LicenseApi, Customer } from '@hcworkspace/ecui/meplicense';
import { TestBed, inject } from '@angular/core/testing';
import { LicenseGuard } from './license.guard';
import { hot, readFirst } from '@nrwl/angular/testing';
import { Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';

describe('LicenseGuard', () => {
  let gguard: LicenseGuard;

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
    customerLoadAll() { },
    get customerLoaded$() { return; },
    get customer$() { return; },
    get activationComplete$() { return; },
    get licenseActive$() { return; },
    get customerClaimAcquired$() { return; },
    get licenseLoaded$() { return; },
    getSession() { },
    get sessionAcquired$() { return; },
    clearSession() { }
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LicenseGuard,
        { provide: LicenseApi, useFactory: () => appApi },
        { provide: Router, useClass: RouterStub }
      ]
    });
    gguard = TestBed.get(LicenseGuard);
  });

  it('should ...', inject([LicenseGuard], (guard: LicenseGuard) => {
    expect(guard).toBeTruthy();
  }));


  it('should wait for session', async () => {
    const testFacade = TestBed.get(LicenseApi);

    spyOnProperty(testFacade, 'sessionAcquired$').and.returnValue(hot('ek', { e: false, k: true }) as any);

    const expected$ = hot('-d', { d: true });

    expect(gguard.waitForSession()).toBeObservable(expected$);
  });

  it('should build a tree', async () => {
    const tree = await readFirst(gguard.buildTree());
    expect(tree).toBeTruthy();
  });

  it('should wait for activation', async () => {
    const testFacade = TestBed.get(LicenseApi);

    spyOnProperty(testFacade, 'activationComplete$').and.returnValue(hot('ek', { e: false, k: true }) as any);
    spyOnProperty(testFacade, 'licenseActive$').and.returnValue(hot('kk', { e: false, k: true }) as any);
    spyOnProperty(testFacade, 'customer$').and.returnValue(hot('kk', { e: null, k: customer }) as any);
    spyOnProperty(testFacade, 'sessionAcquired$').and.returnValue(hot('kk', { k: false }) as any);
    spyOn(testFacade, 'getSession').and.callFake(() => { });
    spyOn(gguard, 'waitForSession').and.returnValue(hot('dd', { d: true }) as any)

    const expected$ = hot('-d', { d: true });
    expect(gguard.waitForActivation()).toBeObservable(expected$);
  });

  it('should allow to get session if license is not active', async () => {
    const testFacade = TestBed.get(LicenseApi);

    spyOnProperty(testFacade, 'activationComplete$').and.returnValue(hot('ek', { e: false, k: true }) as any);
    spyOnProperty(testFacade, 'licenseActive$').and.returnValue(hot('kk', { e: false, k: true }) as any);
    spyOnProperty(testFacade, 'customer$').and.returnValue(hot('kk', { e: null, k: customer }) as any);
    spyOnProperty(testFacade, 'sessionAcquired$').and.returnValue(hot('kk', { k: true }) as any);
    spyOn(testFacade, 'getSession').and.callFake(() => { });
    spyOn(gguard, 'waitForSession').and.returnValue(hot('dd', { d: true }) as any)

    const expected$ = hot('-d', { d: true });
    expect(gguard.waitForActivation()).toBeObservable(expected$);
  });

  it('should wait for can activate', async () => {
    const testFacade = TestBed.get(LicenseApi);
    spyOn(testFacade, 'clearSession').and.callFake(() => { });

    const expected$ = hot('d', { d: true });
    spyOn(gguard, 'waitForLicenseActivation').and.returnValue(expected$ as any);

    expect(gguard.canActivate()).toBeObservable(expected$);
  })

});
