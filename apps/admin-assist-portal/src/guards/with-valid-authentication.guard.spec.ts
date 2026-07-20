import { TestBed } from '@angular/core/testing';
import { GuardResult, Router, UrlTree } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, Observable, of } from 'rxjs';
import { canActivateWithValidAuthentication } from './with-valid-authentication.guard';

describe('canActivateWithValidAuthentication', () => {
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let router: Router;

  beforeEach(() => {
    mepAuthenticateFacade = MockService(MepAuthenticateFacade, {
      validAuthentication$: EMPTY,
      authenticatedLogin: jest.fn(),
    });

    router = MockService(Router, {
      parseUrl: (url) => {
        return {
          toString: () => url,
        } as UrlTree;
      },
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacade },
        { provide: Router, useValue: router },
      ],
    });
  });

  it('should return true and call authenticatedLogin if the authentication is valid', async () => {
    mepAuthenticateFacade.validAuthentication$ = of(true);
    const authenticatedLoginSpy = jest.spyOn(mepAuthenticateFacade, 'authenticatedLogin').mockImplementation();

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateWithValidAuthentication(undefined, undefined) as Observable<GuardResult>)
    );

    expect(result).toEqual(true);
    expect(authenticatedLoginSpy).toHaveBeenCalled();
  });

  it('should parse the "transition" url to an url tree if the authentication is not valid', async () => {
    mepAuthenticateFacade.validAuthentication$ = of(false);
    jest.spyOn(mepAuthenticateFacade, 'authenticatedLogin').mockImplementation();

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(canActivateWithValidAuthentication(undefined, undefined) as Observable<GuardResult>)
    );

    expect((result as UrlTree).toString()).toEqual('transition');
  });
});
