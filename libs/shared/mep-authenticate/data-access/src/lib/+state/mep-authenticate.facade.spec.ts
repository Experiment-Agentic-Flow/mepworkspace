import { Store } from '@ngrx/store';
import { EMPTY, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { hot, getTestScheduler } from 'jasmine-marbles';
import { MepAuthenticateFacade } from './mep-authenticate.facade';
import { AuthenticatedLogin, Authorize, ClearSession, ClearToken, GetSession, Login, Logout, SetToken, UpdateAccessToken } from './mep-authenticate.actions';
import { mepAuthenticateQuery } from './mep-authenticate.selectors';

describe('MepAuthenticateFacade', () => {
  beforeEach(() => {
    const storeStub = <any>{
      select(selector: any) {
        return EMPTY;
      },
      dispatch(action: any) {},
    };

    TestBed.configureTestingModule({
      providers: [MepAuthenticateFacade, { provide: Store, useValue: storeStub }],
    });
  });

  describe('logout', () => {
    it('should dispatch an action to logout with the current session token id', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      spyOn(storeStub, 'select').and.callFake((selector) => {
        return selector === mepAuthenticateQuery.getSessionToken ? hot('a', { a: { uuid: 'token-uuid' } }) : hot('-');
      });

      const component = TestBed.inject(MepAuthenticateFacade);
      component.logout();
      getTestScheduler().flush();

      expect(dispatchSpy).toHaveBeenCalledWith(new Logout('token-uuid'));
    });
  });

  describe('userName$', () => {
    it('should provide the authenticated user name from the stored session token', () => {
      const storeStub = TestBed.inject(Store);
      spyOn(storeStub, 'select').and.callFake((selector) => {
        return selector === mepAuthenticateQuery.getUserName ? hot('a', { a: 'user-name' }) : hot('-');
      });

      const component = TestBed.inject(MepAuthenticateFacade);
      expect(component.userName$).toBeObservable(hot('a', { a: 'user-name' }));
    });
  });

  describe('isAuthenticated$', () => {
    it('should provide the authenticated flag from state', () => {
      const storeStub = TestBed.inject(Store);

      spyOn(storeStub, 'select').and.callFake((selector) => {
        return selector === mepAuthenticateQuery.getAuthenticated ? hot('a', { a: true }) : hot('-');
      });

      const component = <MepAuthenticateFacade>TestBed.inject(MepAuthenticateFacade);
      expect(component.isAuthenticated$).toBeObservable(hot('a', { a: true }));
    });
  });

  describe('user id', () => {
    it('should return a user id', () => {
      const storeStub = TestBed.inject(Store);
      const spy = spyOn(storeStub, 'select').and.callFake((selector) => {
        return selector === mepAuthenticateQuery.getUserId ? hot('a', { a: { uuid: 'booya' } }) : hot('-');
      });
      const component = <MepAuthenticateFacade>TestBed.inject(MepAuthenticateFacade);
      const result = component.userId$;
      expect(spy).toHaveBeenCalled();
      expect(result).toBeObservable(hot('a', { a: { uuid: 'booya' } }));
    });
  });

  describe('token', () => {
    it('should return a token', () => {
      const storeStub = TestBed.inject(Store);
      const spy = spyOn(storeStub, 'select').and.callFake((selector) => {
        return selector === mepAuthenticateQuery.getAccessToken
          ? hot('a', { a: { token: { accessToken: 'at' } } })
          : hot('-');
      });
      const component = <MepAuthenticateFacade>TestBed.inject(MepAuthenticateFacade);
      const result = component.token$;
      expect(spy).toHaveBeenCalled();
      expect(result).toBeObservable(hot('a', { a: { token: { accessToken: 'at' } } }));
    });
  });

  describe('trimble admin', () => {
    it('should return true', () => {
      const storeStub = TestBed.inject(Store);

      const spy = spyOn(storeStub, 'select').and.callFake((selector) => {
        return selector === mepAuthenticateQuery.isTrimbleAdmin ? hot('a', { a: true }) : hot('-');
      });

      const component = <MepAuthenticateFacade>TestBed.inject(MepAuthenticateFacade);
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

  describe('setToken', () => {
    it('should dispatch a SetToken action with the current session token', () => {
      const storeStub = TestBed.inject(Store);

      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

      const facade = new MepAuthenticateFacade(storeStub);
      facade.setToken(<any>{});

      const action = dispatchSpy.calls.first().args[0];
      expect(action).toEqual(jasmine.any(SetToken));
    });
  });

  describe('clearToken', () => {
    it('should dispatch a ClearToken action', () => {
      const storeStub = TestBed.inject(Store);

      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

      const facade = new MepAuthenticateFacade(storeStub);
      facade.clearToken();

      const action = dispatchSpy.calls.first().args[0];
      expect(action).toEqual(jasmine.any(ClearToken));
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
      facade.login(<any>{}, <any>{});

      const action = dispatchSpy.calls.first().args[0];
      expect(action).toEqual(jasmine.any(Login));
    });
  });

  describe('authenticatedLogin', () => {
    it('should dispatch an AuthenticatedLogin action', () => {
      const storeStub = TestBed.inject(Store);

      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

      const facade = new MepAuthenticateFacade(storeStub);
      facade.sessionToken$ = of(<any>{});
      facade.authenticatedLogin();

      const action = dispatchSpy.calls.first().args[0];
      expect(action).toEqual(jasmine.any(AuthenticatedLogin));
    });
  });
});
