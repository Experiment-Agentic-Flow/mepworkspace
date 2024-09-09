import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { EMPTY, of } from 'rxjs';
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

describe('MepAuthenticateFacade', () => {
  beforeEach(() => {
    const storeStub = {
      select: () => EMPTY,
      dispatch: () => {},
    } as any;

    TestBed.configureTestingModule({
      providers: [MepAuthenticateFacade, { provide: Store, useValue: storeStub }],
    });
  });

  describe('logou', () => {
    it(`should dispatch 'Logout' action`, () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');

      const component = TestBed.inject(MepAuthenticateFacade);
      component.logout();
      getTestScheduler().flush();

      expect(dispatchSpy).toHaveBeenCalledWith(new Logout());
    });
  });

  describe('userName$', () => {
    it('should provide the authenticated user name from the stored session token', () => {
      const storeStub = TestBed.inject(Store);
      spyOn(storeStub, 'select').and.callFake((selector) =>
        selector === mepAuthenticateQuery.getUserName ? hot('a', { a: 'user-name' }) : hot('-')
      );

      const component = TestBed.inject(MepAuthenticateFacade);
      expect(component.userName$).toBeObservable(hot('a', { a: 'user-name' }));
    });
  });

  describe('isAuthenticated$', () => {
    it('should provide the authenticated flag from state', () => {
      const storeStub = TestBed.inject(Store);

      spyOn(storeStub, 'select').and.callFake((selector) =>
        selector === mepAuthenticateQuery.getAuthenticated ? hot('a', { a: true }) : hot('-')
      );

      const component = TestBed.inject(MepAuthenticateFacade);
      expect(component.isAuthenticated$).toBeObservable(hot('a', { a: true }));
    });
  });

  describe('user id', () => {
    it('should return a user id', () => {
      const storeStub = TestBed.inject(Store);
      const spy = spyOn(storeStub, 'select').and.callFake((selector) =>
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
      const spy = spyOn(storeStub, 'select').and.callFake((selector) =>
        selector === mepAuthenticateQuery.getAccessToken ? hot('a', { a: { token: { accessToken: 'at' } } }) : hot('-')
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

      const spy = spyOn(storeStub, 'select').and.callFake((selector) =>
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

      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

      const facade = new MepAuthenticateFacade(storeStub);
      facade.clearSession();

      const action = dispatchSpy.calls.first().args[0];
      expect(action).toEqual(jasmine.any(ClearSession));
    });
  });

  describe('getSession', () => {
    it('should dispatch a GetSession action', () => {
      const storeStub = TestBed.inject(Store);

      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

      const facade = new MepAuthenticateFacade(storeStub);
      facade.getSession();

      const action = dispatchSpy.calls.first().args[0];
      expect(action).toEqual(jasmine.any(GetSession));
    });
  });

  describe('deleteSession', () => {
    it('should dispatch a deleteSession action', () => {
      const storeStub = TestBed.inject(Store);

      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

      const facade = new MepAuthenticateFacade(storeStub);
      facade.deleteSession();

      const action = dispatchSpy.calls.first().args[0];
      expect(action).toEqual(jasmine.any(DeleteSession));
    });
  });


  describe('setToken', () => {
    it('should dispatch a SetToken action with the current session token', () => {
      const storeStub = TestBed.inject(Store);

      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

      const facade = new MepAuthenticateFacade(storeStub);
      facade.setToken({} as any);

      const action = dispatchSpy.calls.first().args[0];
      expect(action).toEqual(jasmine.any(SetToken));
    });
  });

  describe('authorize', () => {
    it('should dispatch a Authorize action', () => {
      const accessToken = 'test-access-token';

      const storeStub = TestBed.inject(Store);

      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

      const facade = new MepAuthenticateFacade(storeStub);
      facade.authorize(accessToken);

      const action = dispatchSpy.calls.first().args[0] as Authorize;
      expect(action).toEqual(jasmine.any(Authorize));
      expect(action.accessToken).toBe(accessToken);
    });
  });

  describe('updateAccessToken', () => {
    it('should dispatch a UpdateAccessToken action', () => {
      const accessToken = 'test-access-token';

      const storeStub = TestBed.inject(Store);

      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

      const facade = new MepAuthenticateFacade(storeStub);
      facade.updateAccessToken(accessToken);

      const action = dispatchSpy.calls.first().args[0] as UpdateAccessToken;
      expect(action).toEqual(jasmine.any(UpdateAccessToken));
      expect(action.accessToken).toBe(accessToken);
    });
  });

  describe('login', () => {
    it('should dispatch a Login action', () => {
      const storeStub = TestBed.inject(Store);

      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

      const facade = new MepAuthenticateFacade(storeStub);
      facade.login({} as any, {} as any);

      const action = dispatchSpy.calls.first().args[0];
      expect(action).toEqual(jasmine.any(Login));
    });
  });

  describe('authenticatedLogin', () => {
    it('should dispatch an AuthenticatedLogin action', () => {
      const storeStub = TestBed.inject(Store);

      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

      const facade = new MepAuthenticateFacade(storeStub);
      facade.sessionToken$ = of({} as any);
      facade.authenticatedLogin();

      const action = dispatchSpy.calls.first().args[0];
      expect(action).toEqual(jasmine.any(AuthenticatedLogin));
    });
  });
});
