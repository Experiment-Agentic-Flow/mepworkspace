import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { of } from 'rxjs';
import { DesktopAccessTokenGuard } from './desktop-access-token.guard';
import { FmsconnectFacade } from '@hcworkspace/fmsconnect/data-access';

describe('DesktopAccessTokenGuard', () => {
  let guard: DesktopAccessTokenGuard;
  const mepAuthenticateFacade = {
    setToken: (token: string) => {},
    sessionToken$: of(),
  };
  const fmsconnectFacade = {
    setTokenConfig: ({accessToken:string}) => {}
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        DesktopAccessTokenGuard, 
        { 
          provide: MepAuthenticateFacade, 
          useFactory: () => mepAuthenticateFacade 
        },
        {
          provide: FmsconnectFacade, 
          useFactory: () => fmsconnectFacade 
        }
      ],
    });
    guard = TestBed.inject(DesktopAccessTokenGuard);
    guard.window = <any>{
      location: {
        _href: 'http://localhost/currentUrl',
        get href() {
          return this._href;
        },
        set href(value: string) {
          this._href = value;
        },
      },
    };
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  describe('canActivate', () => {
    it('should activate the route if the accesstoken is not null', () => {
      const accessToken = 'test-access-token';
      let sessionToken = { accessToken: accessToken } as any;
      let tokenConfig = {
        accessToken: accessToken,
        refreshToken: ''
      }
      mepAuthenticateFacade.sessionToken$ = of({ accessToken: null } as any);
      const setSpyOnMepAuthenticateFacade = spyOn(mepAuthenticateFacade, 'setToken');
      const setSpyOnFmsconnectFacade = spyOn(fmsconnectFacade, 'setTokenConfig');

      let result = guard.canActivate({ queryParams: { accesstoken: accessToken } } as any);

      expect(setSpyOnMepAuthenticateFacade).toHaveBeenCalledWith(sessionToken);
      expect(setSpyOnFmsconnectFacade).toHaveBeenCalledWith(tokenConfig);
      expect(guard.window.location.href).toEqual('http://localhost/currentUrl');
      expect(result).toBeTruthy();
    });

    it('should activate the route if the accesstoken is undefined', () => {
      const accessToken = undefined;
      const setSpyOnMepAuthenticateFacade = spyOn(mepAuthenticateFacade, 'setToken');

      let result = guard.canActivate({ queryParams: { accesstoken: accessToken } } as any);
      const setSpyOnFmsconnectFacade = spyOn(fmsconnectFacade, 'setTokenConfig');

      expect(setSpyOnFmsconnectFacade).not.toHaveBeenCalled();
      expect(setSpyOnMepAuthenticateFacade).not.toHaveBeenCalled();
      expect(guard.window.location.href).toEqual('http://localhost/currentUrl');
      expect(result).toBeTruthy();
    });
  });
});
