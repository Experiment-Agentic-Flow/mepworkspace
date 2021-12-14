
import { TestBed, inject } from '@angular/core/testing';
import { hot } from 'jasmine-marbles';
import { readFirst } from '@nrwl/angular/testing/src/testing-utils';
import { Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { HideSystemsGuard } from './hide-systems.guard';
import { HideSystemsService } from '../hide-systems.service';

describe('HideSystemsGuard', () => {
  let hideSystemsGuard: HideSystemsGuard;

  class RouterStub {
    parseUrl(): Observable<UrlTree> {
      return of(new UrlTree());
    }
  }

  const hideSystemsServiceStub = <any>{
    checkHideSystems() {}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        HideSystemsGuard,
        { provide: HideSystemsService, useFactory: () => hideSystemsServiceStub },
        { provide: Router, useClass: RouterStub }
      ]
    });
    hideSystemsGuard = TestBed.inject(HideSystemsGuard);
  });

  it('should inject the guard', inject([HideSystemsGuard], (hideSystemsGuard: HideSystemsGuard) => {
    expect(hideSystemsGuard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await readFirst(hideSystemsGuard.buildTree('url'));
    expect(tree).toBeTruthy();
  });

  it('should activate if checkHideSystems() returns false', () => {
    const hideSystemsService = TestBed.inject(HideSystemsService);
    spyOn(hideSystemsService, 'checkHideSystems').and.returnValue(of(false));

    const emits = [];
    hideSystemsGuard.canActivate().subscribe(e => emits.push(e));

    expect(emits[0]).toEqual(true);
  });

  it('should not activate if checkHideSystems() returns true', () => {
    const hideSystemsService = TestBed.inject(HideSystemsService);
    spyOn(hideSystemsService, 'checkHideSystems').and.returnValue(of(true));

    const expected$ = hot('d|', { d: 'TEST' });
    spyOn(hideSystemsGuard, 'buildTree').and.callFake(() => expected$);
    expect(hideSystemsGuard.canActivate()).toBeObservable(expected$);
  });
});
