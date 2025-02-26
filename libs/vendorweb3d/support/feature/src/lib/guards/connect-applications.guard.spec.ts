import { TestBed, inject } from '@angular/core/testing';
import { take } from 'rxjs/operators';
import { hot } from 'jasmine-marbles';
import { RouterTestingModule } from '@angular/router/testing';
import { ConnectApplicationsGuard } from './connect-applications.guard';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { EnvironmentsService } from '@hcworkspace/vendorweb3d/shared/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { of } from 'rxjs';

describe('ConnectApplicationsGuard', () => {
  let guard: ConnectApplicationsGuard;
  let environmentsService: EnvironmentsService;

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

  const mockEnvironmentService = {
    isNotProduction: jest.fn(),
    isQA: jest.fn(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        ConnectApplicationsGuard,
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: LicenseFacade, useValue: mockLicenseFacade },
        { provide: EnvironmentsService, useValue: mockEnvironmentService },
      ],
    });

    guard = TestBed.inject(ConnectApplicationsGuard);
    environmentsService = TestBed.inject(EnvironmentsService);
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
    jest.spyOn(environmentsService, 'isNotProduction').mockReturnValue(true);
    jest.spyOn(environmentsService, 'isQA').mockReturnValue(false);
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
