import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { EMPTY, of, ReplaySubject } from 'rxjs';
import {
  AuthenticatedLogin,
  Authorize,
  ClearSession,
  DeleteSession,
  GetSession,
  Login,
  Logout,
  SetToken,
  UpdateAccessToken,
} from './mep-authenticate.actions';
import { MepAuthenticateFacade } from './mep-authenticate.facade';
import { mepAuthenticateQuery } from './mep-authenticate.selectors';
import { provideMockActions } from '@ngrx/effects/testing';
import * as MepAuthenticateActions from './mep-authenticate.actions';
import { SessionToken } from '../models/session-token.model';

describe('MepAuthenticateFacade', () => {
  let actions$: ReplaySubject<any>;
  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const storeStub = {
      select: () => EMPTY,
      selectSignal: () => '',
      dispatch: () => {},
    } as any;

    TestBed.configureTestingModule({
      providers: [MepAuthenticateFacade, { provide: Store, useValue: storeStub }, provideMockActions(() => actions$)],
    });
  });

  describe('logou', () => {
    it(`should dispatch 'Logout' action`, () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      const component = TestBed.inject(MepAuthenticateFacade);
      component.logout();
      getTestScheduler().flush();

      expect(dispatchSpy).toHaveBeenCalledWith(new Logout());
    });
  });

  describe('userName$', () => {
    it('should provide the authenticated user name from the stored session token', () => {
      const storeStub = TestBed.inject(Store);
      jest
        .spyOn(storeStub, 'select')
        .mockImplementation((selector: any) =>
          selector === mepAuthenticateQuery.getUserName ? hot('a', { a: 'user-name' }) : hot('-')
        );

      const component = TestBed.inject(MepAuthenticateFacade);
      expect(component.userName$).toBeObservable(hot('a', { a: 'user-name' }));
    });
  });

  describe('isAuthenticated$', () => {
    it('should provide the authenticated flag from state', () => {
      const storeStub = TestBed.inject(Store);

      jest
        .spyOn(storeStub, 'select')
        .mockImplementation((selector: any) =>
          selector === mepAuthenticateQuery.getAuthenticated ? hot('a', { a: true }) : hot('-')
        );

      const component = TestBed.inject(MepAuthenticateFacade);
      expect(component.isAuthenticated$).toBeObservable(hot('a', { a: true }));
    });
  });

  describe('user id', () => {
    it('should return a user id', () => {
      const storeStub = TestBed.inject(Store);
      const spy = jest
        .spyOn(storeStub, 'select')
        .mockImplementation((selector: any) =>
          selector === mepAuthenticateQuery.getUserId ? hot('a', { a: { uuid: 'booya' } }) : hot('-')
        );
      const component = TestBed.inject(MepAuthenticateFacade);
      const result = component.userId$;
      expect(spy).toHaveBeenCalled();
      expect(result).toBeObservable(hot('a', { a: { uuid: 'booya' } }));
    });
  });

  describe('token', () => {
    it('should return a token', () => {
      const storeStub = TestBed.inject(Store);
      const spy = jest
        .spyOn(storeStub, 'select')
        .mockImplementation((selector: any) =>
          selector === mepAuthenticateQuery.getAccessToken
            ? hot('a', { a: { token: { accessToken: 'at' } } })
            : hot('-')
        );
      const component = TestBed.inject(MepAuthenticateFacade);
      const result = component.token$;
      expect(spy).toHaveBeenCalled();
      expect(result).toBeObservable(hot('a', { a: { token: { accessToken: 'at' } } }));
    });
  });

  describe('trimble admin', () => {
    it('should return true', () => {
      const storeStub = TestBed.inject(Store);

      const spy = jest
        .spyOn(storeStub, 'select')
        .mockImplementation((selector: any) =>
          selector === mepAuthenticateQuery.isTrimbleAdmin ? hot('a', { a: true }) : hot('-')
        );

      const component = TestBed.inject(MepAuthenticateFacade);
      const result = component.isTrimbleAdmin$;
      expect(spy).toHaveBeenCalled();
      expect(result).toBeObservable(hot('a', { a: true }));
    });
  });

  describe('clearSession', () => {
    it('should dispatch a ClearSession action', () => {
      const storeStub = TestBed.inject(Store);

      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      const facade = new MepAuthenticateFacade(storeStub, actions$);
      facade.clearSession();

      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(expect.any(ClearSession));
    });
  });

  describe('getSession', () => {
    it('should dispatch a GetSession action', () => {
      const storeStub = TestBed.inject(Store);

      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      const facade = new MepAuthenticateFacade(storeStub, actions$);
      facade.getSession();

      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(expect.any(GetSession));
    });
  });

  describe('deleteSession', () => {
    it('should dispatch a deleteSession action', () => {
      const storeStub = TestBed.inject(Store);

      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      const facade = new MepAuthenticateFacade(storeStub, actions$);
      facade.deleteSession();

      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(expect.any(DeleteSession));
    });
  });

  describe('setToken', () => {
    it('should dispatch a SetToken action with the current session token', () => {
      const storeStub = TestBed.inject(Store);

      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      const facade = new MepAuthenticateFacade(storeStub, actions$);
      facade.setToken({} as any);

      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(expect.any(SetToken));
    });
  });

  describe('authorize', () => {
    it('should dispatch a Authorize action', () => {
      const accessToken = 'test-access-token';

      const storeStub = TestBed.inject(Store);

      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      const facade = new MepAuthenticateFacade(storeStub, actions$);
      facade.authorize(accessToken);

      const action = dispatchSpy.mock.calls[0][0] as unknown as Authorize;
      expect(action).toEqual(expect.any(Authorize));
      expect(action.accessToken).toBe(accessToken);
    });
  });

  describe('updateAccessToken', () => {
    it('should dispatch a UpdateAccessToken action', () => {
      const accessToken = 'test-access-token';

      const storeStub = TestBed.inject(Store);

      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      const facade = new MepAuthenticateFacade(storeStub, actions$);
      facade.updateAccessToken(accessToken);

      const action = dispatchSpy.mock.calls[0][0] as unknown as UpdateAccessToken;
      expect(action).toEqual(expect.any(UpdateAccessToken));
      expect(action.accessToken).toBe(accessToken);
    });
  });

  describe('login', () => {
    it('should dispatch a Login action', () => {
      const storeStub = TestBed.inject(Store);

      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      const facade = new MepAuthenticateFacade(storeStub, actions$);
      facade.login({} as any, {} as any);

      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(expect.any(Login));
    });
  });

  describe('authenticatedLogin', () => {
    it('should dispatch an AuthenticatedLogin action', () => {
      const storeStub = TestBed.inject(Store);

      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

      const facade = new MepAuthenticateFacade(storeStub, actions$);
      facade.sessionToken$ = of({} as any);
      facade.authenticatedLogin();

      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(expect.any(AuthenticatedLogin));
    });
  });

  describe('userEmail', () => {
    it('should return a user email', () => {
      const store = TestBed.inject(Store);
      const spy = jest
        .spyOn(store, 'selectSignal')
        .mockImplementation((selector: any) =>
          selector === mepAuthenticateQuery.getUserEmail ? signal('user@email.mail') : signal('-')
        );
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      const result = mepAuthenticateFacade.userEmail();
      expect(spy).toHaveBeenCalled();
      expect(result).toEqual('user@email.mail');
    });
  });

  describe('tokenRefreshSuccess$', () => {
    it('should emit when the TokenRefreshSuccess action is dispatched', () => {
      const subject = TestBed.inject(MepAuthenticateFacade);
      const emits = [];

      subject.tokenRefreshSuccess$.subscribe((emit) => emits.push(emit));

      actions$.next(
        new MepAuthenticateActions.TokenRefreshSuccess({
          refreshedToken: {} as SessionToken,
          expiredToken: {} as SessionToken,
        })
      );

      expect(emits.length).toEqual(1);
      expect(emits[0].type).toEqual('[MepAuthenticate] Token Refresh Success');
    });
  });
});
