import { TestBed, async, inject } from '@angular/core/testing';

import { MepAuthGuard } from './mep-auth.guard';
import { AuthFacade } from '@hcworkspace/persist';
import { hot, readFirst, cold } from '@nrwl/nx/testing';
import { Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';

describe('MepAuthGuard', () => {
  let gguard: MepAuthGuard;

  class RouterStub {
    parseUrl(url: string) : Observable<UrlTree> {
      return of(new UrlTree());
    }
  }

  const authFacade: AuthFacade = <any> {
    get validAuthentication$() {return;}
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MepAuthGuard,
        { provide: AuthFacade, useFactory: () => authFacade},
        {provide: Router, useClass: RouterStub }
      ]
    });

    gguard = TestBed.get(MepAuthGuard);
  });

  it('should ...', inject([MepAuthGuard], (guard: MepAuthGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await readFirst( gguard.buildTree());
    expect(tree).toBeTruthy();
  });

  it('should activate', async() => {
    const testFacade = TestBed.get(AuthFacade);
    const validAuthMarbles = hot('a', {a: true});
    const expected$ = hot('d', { d: true });

    spyOnProperty(testFacade, 'validAuthentication$').and.returnValue(validAuthMarbles);
    expect(gguard.canActivate() ).toBeObservable(expected$);
  })

  it('should not activate', async() => {
    const testFacade = TestBed.get(AuthFacade);
    const validAuthMarbles = hot('a', {a: false});

    spyOnProperty(testFacade, 'validAuthentication$').and.returnValue(validAuthMarbles);
    expect(gguard.canActivate()).toBeTruthy();
  })

});
