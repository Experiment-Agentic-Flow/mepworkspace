import { TestBed, inject } from '@angular/core/testing';
import { MepAuthGuard } from './mep-auth.guard';
import { hot, readFirst } from '@nrwl/nx/testing';
import { Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { MepAuthApi } from '../publicapi/MepAuthApi';

describe('MepAuthGuard', () => {
  let gguard: MepAuthGuard;

  class RouterStub {
    parseUrl(url: string) : Observable<UrlTree> {
      return of(new UrlTree());
    }
  }

  const appApi: MepAuthApi = <any> {
    get validAuthentication$() {return;}

  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MepAuthGuard,
        { provide: MepAuthApi, useFactory: () => appApi},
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
    const testFacade = TestBed.get(MepAuthApi);
    const validAuthMarbles = hot('a', {a: true});
    const expected$ = hot('d', { d: true });

    spyOnProperty(testFacade, 'validAuthentication$').and.returnValue(validAuthMarbles);
    expect(gguard.canActivate() ).toBeObservable(expected$);
  })

  it('should not activate', async() => {
    const testFacade = TestBed.get(MepAuthApi);
    const validAuthMarbles = hot('a', {a: false});

    spyOnProperty(testFacade, 'validAuthentication$').and.returnValue(validAuthMarbles);
    expect(gguard.canActivate()).toBeTruthy();
  })

});
