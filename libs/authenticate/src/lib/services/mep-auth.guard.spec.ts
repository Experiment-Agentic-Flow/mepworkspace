import { TestBed, async, inject } from '@angular/core/testing';

import { MepAuthGuard } from './mep-auth.guard';
import { AuthFacade } from '@hcworkspace/persist';
import { hot, readFirst } from '@nrwl/nx/testing';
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
    getSession() {},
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

  xit('should activate', async() => {
    const testFacade = TestBed.get(AuthFacade);
    spyOnProperty(testFacade, 'validAuthentication$').and.returnValue(hot('-k', {k: true}) );
    const expected$ = hot('-d', { d: true });
    expect(gguard.canActivate() ).toBeObservable(expected$);
  })

});
