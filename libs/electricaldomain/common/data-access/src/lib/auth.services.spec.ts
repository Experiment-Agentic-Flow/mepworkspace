import { TestBed } from '@angular/core/testing';
import { BehaviorSubject, Subject } from 'rxjs';
import { ElectricalDomainAuthService } from './auth.services';
import { WebViewService, WebViewMessage } from './web-view-service';
import { MepAuthenticateFacade } from 'libs/shared/platform/mep-authenticate/data-access/src/lib/+state/mep-authenticate.facade';
import { TokenStorageService } from './token-storage.service';

describe('ElectricalDomainAuthService', () => {
  let service: ElectricalDomainAuthService;
  let sessionToken$: BehaviorSubject<any>;
  let webViewMessage$: Subject<WebViewMessage>;
  let tokenStorageServiceMock: {
    getToken: jest.Mock<string | null, []>;
    setToken: jest.Mock<void, [string]>;
  };

  beforeEach(() => {
    sessionToken$ = new BehaviorSubject<any>(null);
    webViewMessage$ = new Subject<WebViewMessage>();
    tokenStorageServiceMock = {
      getToken: jest.fn(),
      setToken: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        ElectricalDomainAuthService,
        {
          provide: WebViewService,
          useValue: {
            webViewMessage: webViewMessage$,
            postMessage: jest.fn(),
          },
        },
        {
          provide: MepAuthenticateFacade,
          useValue: {
            sessionToken$,
          },
        },
        {
          provide: TokenStorageService,
          useValue: tokenStorageServiceMock,
        },
      ],
    });

    service = TestBed.inject(ElectricalDomainAuthService);
  });

  it('should persist session access token into token storage', () => {
    sessionToken$.next({ accessToken: 'session-token' });

    expect(tokenStorageServiceMock.setToken).toHaveBeenCalledWith('session-token');
  });

  it('should return token from token storage in authenticate mode', () => {
    tokenStorageServiceMock.getToken.mockReturnValue('stored-token');

    expect(service.getAccessToken()).toBe('stored-token');
    expect(tokenStorageServiceMock.getToken).toHaveBeenCalledTimes(1);
  });

  it('should return injected token in external mode', () => {
    service.setQueryParameterMode('external-token');

    expect(service.getAccessToken()).toBe('external-token');
    expect(tokenStorageServiceMock.getToken).not.toHaveBeenCalled();
  });
});
