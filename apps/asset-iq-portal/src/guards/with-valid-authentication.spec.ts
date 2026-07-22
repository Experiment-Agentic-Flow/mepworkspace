import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';
import { canActivateWithValidAuthentication } from './with-valid-authentication.guard'; // Adjust import path
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AssetIQPortalRoutes } from '../settings/asset-iq-portal-routes';

describe('canActivateWithValidAuthentication', () => {
  let mockFacade: jest.Mocked<any>;
  let mockRouter: jest.Mocked<any>;
  let validAuthentication$: BehaviorSubject<boolean>;

  // Create a dummy UrlTree object to verify redirection
  const mockUrlTree = {} as UrlTree;

  beforeEach(() => {
    validAuthentication$ = new BehaviorSubject<boolean>(true);

    mockFacade = {
      validAuthentication$: validAuthentication$.asObservable(),
      authenticatedLogin: jest.fn(),
    };

    mockRouter = {
      parseUrl: jest.fn().mockReturnValue(mockUrlTree),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: MepAuthenticateFacade, useValue: mockFacade },
        { provide: Router, useValue: mockRouter },
      ],
    });
  });

  it('should allow activation and trigger login when authentication is valid', (done) => {
    validAuthentication$.next(true);

    const guardObservable = TestBed.runInInjectionContext(() =>
      canActivateWithValidAuthentication({} as any, {} as any)
    ) as Observable<boolean | UrlTree>;

    guardObservable.subscribe((result) => {
      // Assertions
      expect(result).toBe(true);
      expect(mockFacade.authenticatedLogin).toHaveBeenCalledTimes(1);
      expect(mockRouter.parseUrl).not.toHaveBeenCalled();
      done();
    });
  });

  it('should redirect to Transition route when authentication is invalid', (done) => {
    validAuthentication$.next(false);

    const guardObservable = TestBed.runInInjectionContext(() =>
      canActivateWithValidAuthentication({} as any, {} as any)
    ) as Observable<boolean | UrlTree>;

    guardObservable.subscribe((result) => {
      // Assertions
      expect(result).toBe(mockUrlTree);
      expect(mockRouter.parseUrl).toHaveBeenCalledWith(AssetIQPortalRoutes.Transition);
      expect(mockFacade.authenticatedLogin).not.toHaveBeenCalled();
      done();
    });
  });
});
