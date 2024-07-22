import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { AuthenticateApiService } from './authenticate-api.service';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { mepAuthenticateQuery } from '../+state/mep-authenticate.selectors';

describe('AuthenticateApiService', () => {
  let service: AuthenticateApiService;
  let store: Store;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AuthenticateApiService, provideMockStore({})],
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
      let expectedUserId ='user-id';
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(mepAuthenticateQuery.getUserId, expectedUserId);

      const subject = TestBed.inject(AuthenticateApiService);
      let userIdResult;
      subject.userId$.subscribe((userId) => (userIdResult = userId));

      expect(expectedUserId).toEqual(userIdResult);
    });
  });

  describe('accessToken$', () => {
    it('should provide the accessToken', () => {
      let expectedToken ='expectedToken';
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(mepAuthenticateQuery.getAccessToken, expectedToken);

      const subject = TestBed.inject(AuthenticateApiService);
      let accessTokenResult;
      subject.accessToken$.subscribe((userId) => (accessTokenResult = userId));

      expect(accessTokenResult).toEqual(expectedToken);
    });
  });

  describe('userName$', () => {
    it('should provide the user name', () => {
      let expectedUserName ='user-name';
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(mepAuthenticateQuery.getUserName, expectedUserName);

      const subject = TestBed.inject(AuthenticateApiService);
      let userNameResult;
      subject.userName$.subscribe((userName) => (userNameResult = userName));

      expect(expectedUserName).toEqual(userNameResult);
    });
  });

});
