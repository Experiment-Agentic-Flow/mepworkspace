import { TestBed, inject } from '@angular/core/testing';
import { take } from 'rxjs/operators';
import { hot } from 'jasmine-marbles';
import { of } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';
import { DesktopAccessTokenGuard } from './desktop-access-token.guard';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ActivatedRouteSnapshot } from '@angular/router';

describe('MepAuthGuard', () => {
  let guard: DesktopAccessTokenGuard;

  const mepAuthenticateFacadeStub = <any>{
    get sessionToken$() {
        return of(null);
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        DesktopAccessTokenGuard,
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub }
      ],
    });

    guard = TestBed.inject(DesktopAccessTokenGuard);
  });

  it('should ...', inject([DesktopAccessTokenGuard], (guard: DesktopAccessTokenGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await guard.buildTree().pipe(take(1)).toPromise();
    expect(tree).toBeTruthy();
  });

  it('should activate', async () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const validAuthMarbles = hot('a', { a: 'token' });
    const expected$ = hot('d', { d: true });

    jest.spyOn(mepAuthenticateFacade, 'sessionToken$', 'get').mockReturnValue(validAuthMarbles);

    const routeSnapshot = new ActivatedRouteSnapshot();
    routeSnapshot.queryParams = { }
    expect(guard.canActivate(routeSnapshot)).toBeObservable(expected$);
  });

  it('should not activate', async () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const validAuthMarbles = hot('a', { a: null });

    jest.spyOn(mepAuthenticateFacade, 'sessionToken$', 'get').mockReturnValue(validAuthMarbles);
    
    const routeSnapshot = new ActivatedRouteSnapshot();
    routeSnapshot.queryParams = { }

    expect(guard.canActivate(routeSnapshot).pipe(take(1)).toPromise()).toBeTruthy();
  });
});
