import { TestBed, inject } from '@angular/core/testing';
import { take } from 'rxjs/operators';
import { hot } from 'jasmine-marbles';
import { RouterTestingModule } from '@angular/router/testing';
import { ConnectApplicationsGuard } from './connect-applications.guard';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { of } from 'rxjs';

describe('ConnectApplicationsGuard', () => {
  let guard: ConnectApplicationsGuard;

  interface MepAuthenticateFacadeStub {
    validAuthentication$: void;
    authenticatedLogin: () => void;
  }

  const mepAuthenticateFacadeStub: MepAuthenticateFacadeStub = {
    get validAuthentication$() {
      return;
    },
    authenticatedLogin() {},
  };

  const mockLicenseFacade = {
    licenseCheckedOut$: of(true),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        ConnectApplicationsGuard,
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: LicenseFacade, useValue: mockLicenseFacade },
      ],
    });

    guard = TestBed.inject(ConnectApplicationsGuard);
  });

  it('should ...', inject([ConnectApplicationsGuard], (guard: ConnectApplicationsGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await guard.buildTree().pipe(take(1)).toPromise();
    expect(tree).toBeTruthy();
  });

  it('should activate', async () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const validAuthMarbles = hot('a', { a: true });
    const expected$ = hot('d', { d: true });
    jest.spyOn(mepAuthenticateFacade, 'validAuthentication$', 'get').mockReturnValue(validAuthMarbles);
    const authenticatedLoginSpy = jest.spyOn(mepAuthenticateFacade, 'authenticatedLogin');

    expect(guard.canActivate()).toBeObservable(expected$);
    expect(authenticatedLoginSpy).toHaveBeenCalled();
  });

  it('should not activate', async () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const validAuthMarbles = hot('a', { a: false });

    jest.spyOn(mepAuthenticateFacade, 'validAuthentication$', 'get').mockReturnValue(validAuthMarbles);
    expect(guard.canActivate().pipe(take(1)).toPromise()).toBeTruthy();
  });
});
