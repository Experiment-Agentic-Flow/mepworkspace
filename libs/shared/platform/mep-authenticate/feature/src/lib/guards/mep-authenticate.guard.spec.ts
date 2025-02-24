import { TestBed } from '@angular/core/testing';
import { GuardResult, Router } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, Observable, of } from 'rxjs';
import { mepAuthenticateGuard } from './mep-authenticate.guard';

describe('mepAuthenticateGuard', () => {
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let router: Router;

  beforeEach(() => {
    mepAuthenticateFacade = MockService(MepAuthenticateFacade, {
      validAuthentication$: EMPTY,
    });

    router = MockService(Router);

    TestBed.configureTestingModule({
      providers: [
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacade },
        { provide: Router, useValue: router },
      ],
    });
  });

  describe('mepAuthenticateGuard', () => {
    it('should return true if the authentication is valid', async () => {
      mepAuthenticateFacade.validAuthentication$ = of(true);
      jest.spyOn(mepAuthenticateFacade, 'authenticatedLogin').mockImplementation();

      const result = await TestBed.runInInjectionContext(() =>
        firstValueFrom(mepAuthenticateGuard(undefined, undefined) as Observable<GuardResult>)
      );

      expect(result).toEqual(true);
      expect(mepAuthenticateFacade.authenticatedLogin).toHaveBeenCalled();
    });

    it('should parse the "login" url to an url tree if the authentication is not valid', async () => {
      mepAuthenticateFacade.validAuthentication$ = of(false);
      jest.spyOn(mepAuthenticateFacade, 'authenticatedLogin').mockImplementation();
      jest.spyOn(router, 'parseUrl').mockImplementation();

      await TestBed.runInInjectionContext(() =>
        firstValueFrom(mepAuthenticateGuard(undefined, undefined) as Observable<GuardResult>)
      );

      expect(router.parseUrl).toHaveBeenCalledWith('login');
    });
  });
});
