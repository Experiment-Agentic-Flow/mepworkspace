import { TestBed, inject } from '@angular/core/testing';
import { TakeoffListManagementGuard } from './takeoff-list.guard';
import { readFirst, cold } from '@nrwl/angular/testing';
import { Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/persist';

describe('TakeoffListManagementGuard', () => {
  let gguard: TakeoffListManagementGuard;

  class RouterStub {
    parseUrl(url: string): Observable<UrlTree> {
      return of(new UrlTree());
    }
  }

  const licenseFacade = <any>{
    get featureTakeoffListMgmt$() { return; },
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TakeoffListManagementGuard,
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: Router, useClass: RouterStub }
      ]
    });
    gguard = TestBed.get(TakeoffListManagementGuard);
  });

  it('should inject the guard', inject([TakeoffListManagementGuard], (guard: TakeoffListManagementGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await readFirst(gguard.buildTree());
    expect(tree).toBeTruthy();
  });

  it('should activate', async () => {
    const testFacade = TestBed.get(LicenseFacade);
    spyOnProperty(testFacade, 'featureTakeoffListMgmt$').and.returnValue(cold('a|', { a: true }));
    const expected$ = cold('d|', { d: true });
    expect(gguard.canActivate()).toBeObservable(expected$);
  });

  it('should not activate', async () => {
    const testFacade = TestBed.get(LicenseFacade);
    spyOnProperty(testFacade, 'featureTakeoffListMgmt$').and.returnValue(cold('a|', { a: false }));

    // buildTree() should be called and output URLTree
    spyOn(gguard, 'buildTree').and.callThrough();
    expect(gguard.buildTree()).toBeTruthy();

    // Can activate - should output URLTree
    expect(gguard.canActivate()).toBeTruthy();
  });
});
