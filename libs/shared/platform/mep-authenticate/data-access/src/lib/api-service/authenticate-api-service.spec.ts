import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { MepAuthenticateFacade } from '../+state/mep-authenticate.facade';
import { mepAuthenticateQuery } from '../+state/mep-authenticate.selectors';
import { SessionToken } from '../models/session-token.model';
import { AuthenticateApiService } from './authenticate-api.service';
import { of, Subject } from 'rxjs';

describe('AuthenticateApiService', () => {
  let service: AuthenticateApiService;
  let store: Store;
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let tokenRefreshSubject: Subject<void>;
  beforeEach(() => {
    tokenRefreshSubject = new Subject<void>();
    mepAuthenticateFacade = MockService(MepAuthenticateFacade, {
      userEmail: signal('user-email'),
      tokenRefreshSuccess$: tokenRefreshSubject.asObservable(),
    });

    TestBed.configureTestingModule({
      providers: [
        AuthenticateApiService,
        provideMockStore({}),
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacade },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    service = TestBed.inject(AuthenticateApiService);
    store = TestBed.inject(Store);
    expect(service).toBeTruthy();
  });

  describe('getUserId$', () => {
    it('should provide the user id', () => {
      let expectedUserId = 'user-id';
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(mepAuthenticateQuery.getUserId, expectedUserId);

      const subject = TestBed.inject(AuthenticateApiService);
      let userIdResult;
      subject.userId$.subscribe((userId) => (userIdResult = userId));

      expect(expectedUserId).toEqual(userIdResult);
    });
  });

  describe('accessToken', () => {
    it('should provide the accessToken as observable', () => {
      let expectedToken = 'expectedToken';
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(mepAuthenticateQuery.getAccessToken, expectedToken);

      const subject = TestBed.inject(AuthenticateApiService);
      let accessTokenResult;
      subject.accessToken$.subscribe((userId) => (accessTokenResult = userId));

      expect(accessTokenResult).toEqual(expectedToken);
    });

    it('should provide the accessToken as signal', () => {
      let expectedToken = 'expectedToken';
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(mepAuthenticateQuery.getAccessToken, expectedToken);

      const subject = TestBed.inject(AuthenticateApiService);

      expect(subject.accessToken()).toEqual(expectedToken);
    });
  });

  describe('userName ', () => {
    it('should provide the userName', () => {
      let expectedUserName = 'expectedUserName';
      const storeMock = TestBed.inject(MockStore);

      storeMock.overrideSelector(mepAuthenticateQuery.getUserName, expectedUserName);

      const subject = TestBed.inject(AuthenticateApiService);

      expect(subject.userName()).toEqual(expectedUserName);
    });

    it('should provide the accessToken as signal', () => {
      let expectedToken = 'expectedToken';
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(mepAuthenticateQuery.getAccessToken, expectedToken);

      const subject = TestBed.inject(AuthenticateApiService);

      expect(subject.accessToken()).toEqual(expectedToken);
    });
  });

  describe('userName$', () => {
    it('should provide the user name', () => {
      let expectedUserName = 'user-name';
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(mepAuthenticateQuery.getUserName, expectedUserName);

      const subject = TestBed.inject(AuthenticateApiService);
      let userNameResult;
      subject.userName$.subscribe((userName) => (userNameResult = userName));

      expect(expectedUserName).toEqual(userNameResult);
    });
  });

  describe('hasIdToken$', () => {
    [true, false].forEach((testCase) => {
      it('should provide the hasIdToken', (done) => {
        const storeMock = TestBed.inject(MockStore);
        storeMock.overrideSelector(mepAuthenticateQuery.hasIdToken, testCase);

        const subject = TestBed.inject(AuthenticateApiService);

        subject.hasIdToken$.subscribe((hasIdToken) => {
          expect(hasIdToken).toEqual(testCase);
          done();
        });
      });
    });
  });

  describe('sessionToken$', () => {
    [{ uuid: '' } as SessionToken, null].forEach((testCase) => {
      it('should provide the sessionToken', (done) => {
        const storeMock = TestBed.inject(MockStore);
        storeMock.overrideSelector(mepAuthenticateQuery.getSessionToken, testCase);

        const subject = TestBed.inject(AuthenticateApiService);

        subject.sessionToken$.subscribe((sessionToken) => {
          expect(sessionToken).toEqual(testCase);
          done();
        });
      });
    });
  });

  describe('sessionToken', () => {
    it('should provide the sessionToken as signal', () => {
      let expectedSessionToken = { uuid: '123' } as SessionToken;
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(mepAuthenticateQuery.getSessionToken, expectedSessionToken);

      const subject = TestBed.inject(AuthenticateApiService);

      expect(subject.sessionToken()).toEqual(expectedSessionToken);
    });
  });

  describe('deleteSession', () => {
    it('should call delete session on the facade', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      jest.spyOn(mepAuthenticateFacade, 'deleteSession');

      const subject = TestBed.inject(AuthenticateApiService);

      subject.deleteSession();

      expect(mepAuthenticateFacade.deleteSession).toHaveBeenCalled();
    });
  });

  describe('logout', () => {
    it('should call logout on the facade', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      jest.spyOn(mepAuthenticateFacade, 'logout');

      const subject = TestBed.inject(AuthenticateApiService);

      subject.logout();

      expect(mepAuthenticateFacade.logout).toHaveBeenCalled();
    });
  });

  describe('userEmail', () => {
    it('should provide the user email', () => {
      const expectedUserEmail = 'user-email';
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      jest.spyOn(mepAuthenticateFacade, 'userEmail').mockImplementation(signal(expectedUserEmail));

      const subject = TestBed.inject(AuthenticateApiService);

      expect(subject.userEmail()).toEqual(expectedUserEmail);
    });
  });

  describe('tokenRefreshSuccess$', () => {
    it('should emit when token is refreshed', () => {
      const subject = TestBed.inject(AuthenticateApiService);

      let emitted = false;
      subject.tokenRefreshSuccess$.subscribe(() => {
        emitted = true;
      });

      tokenRefreshSubject.next();

      expect(emitted).toBe(true);
    });
  });
});
