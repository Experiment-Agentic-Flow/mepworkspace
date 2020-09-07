import { TestBed, inject } from '@angular/core/testing';
import { ItemManagerGuard } from './item-manager.guard';
import { hot, readFirst, cold } from '@nrwl/angular/testing';
import { Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/persist';

describe('ItemManagerGuard', () => {
  let gguard: ItemManagerGuard;

  class RouterStub {
    parseUrl(url: string) : Observable<UrlTree> {
      return of(new UrlTree());
    }
  }

  const licenseFacade = <any> {
    get featureItemManager$() {return;},
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ItemManagerGuard,
        {provide: LicenseFacade, useFactory: () => licenseFacade},
        {provide: Router, useClass: RouterStub }
      ]
    });
    gguard = TestBed.get(ItemManagerGuard);
  });

  it('should inject the guard', inject([ItemManagerGuard], (guard: ItemManagerGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await readFirst( gguard.buildTree());
    expect(tree).toBeTruthy();
  });

  it('should activate', async () => {
    const testFacade = TestBed.get(LicenseFacade);
    spyOnProperty(testFacade, 'featureItemManager$').and.returnValue( cold('a|', { a: true } ) );
    const expected$ = cold('d|', { d: true });
    expect(gguard.canActivate()).toBeObservable(expected$);
  });

  it('should not activate', async () => {
    const testFacade = TestBed.get(LicenseFacade);
    spyOnProperty(testFacade, 'featureItemManager$').and.returnValue( cold('a|', { a: false } ) );

    // buildTree should be called and output URLTree
    spyOn(gguard, 'buildTree').and.callThrough();
    expect(gguard.buildTree()).toBeTruthy();

    // can activate should output URLTree
    expect(gguard.canActivate()).toBeTruthy();
  });

});
