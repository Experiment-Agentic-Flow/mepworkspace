import { AuthFacade } from './auth.facade';
import { Store } from '@ngrx/store';
import { EMPTY } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { authQuery } from './auth.selectors';
import { hot, getTestScheduler } from 'jasmine-marbles';
import {
  Logout,
  AuthenticateMcaaToken,
  SetToken,
  GetSession,
  ClearSession,
  ClearToken,
  Login
} from './actions/actions';

describe('AuthFacade', () => {
  beforeEach(() => {
    const storeStub = <any>{
      select(selector: any) {
        return EMPTY;
      },
      dispatch(action: any) {}
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [{ provide: Store, useValue: storeStub }]
    });
  });

  describe('logout', () => {
    it('should dispatch an action to logout with the current session token id', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      spyOn(storeStub, 'select').and.callFake(selector => {
        return selector === authQuery.getSessionToken ? hot('a', { a: { uuid: 'token-uuid' } }) : hot('-');
      });

      const component = <AuthFacade>TestBed.inject(AuthFacade);
      component.logout();
      getTestScheduler().flush();

      expect(dispatchSpy).toHaveBeenCalledWith(new Logout('token-uuid'));
    });
  });

  describe('mcaaAuthDetails$', () => {
    it('should return the MCAA Auth details from the store', () => {
      const storeStub = TestBed.inject(Store);
      spyOn(storeStub, 'select').and.callFake(selector => {
        return selector === authQuery.getMcaaAuthDetails ? hot('a', { a: 'mcaaDetails' }) : hot('-');
      });

<<<<<<< HEAD
    describe('logout', () => {
        it('should dispatch an action to logout with the current session token id', () => {
            const storeStub = TestBed.inject(Store);
            const dispatchSpy = spyOn(storeStub, 'dispatch');
            spyOn(storeStub, 'select').and.callFake((selector) => {
                return selector === authQuery.getSessionToken ?
                    hot('a', { a: { uuid: 'token-uuid' } }) : hot('-');
            });

            const component = TestBed.inject(AuthFacade);
            component.logout();
            getTestScheduler().flush();

            expect(dispatchSpy).toHaveBeenCalledWith(new Logout('token-uuid'));
        });
=======
      const component = <AuthFacade>TestBed.inject(AuthFacade);
      expect(component.mcaaAuthDetails$).toBeObservable(hot('a', { a: 'mcaaDetails' }));
>>>>>>> 0a0e5f4ea7a502e8806c10498851f2ead1b6d01f
    });
  });

  describe('userName$', () => {
    it('should provide the authenticated user name from the stored session token', () => {
      const storeStub = TestBed.inject(Store);
      spyOn(storeStub, 'select').and.callFake(selector => {
        return selector === authQuery.getUserName ? hot('a', { a: 'user-name' }) : hot('-');
      });

      const component = <AuthFacade>TestBed.inject(AuthFacade);
      expect(component.userName$).toBeObservable(hot('a', { a: 'user-name' }));
    });
  });

<<<<<<< HEAD
            const storeStub = TestBed.inject(Store);
            spyOn(storeStub, 'select').and.callFake((selector) => {
                return selector === authQuery.getMcaaAuthDetails ?
                    hot('a', { a: 'mcaaDetails' }) : hot('-');
            });

            const component = TestBed.inject(AuthFacade);
            expect(component.mcaaAuthDetails$).toBeObservable(hot('a', { a: 'mcaaDetails' }));
=======
  describe('isAuthenticated$', () => {
    it('should provide the authenticated flag from state', () => {
      const storeStub = TestBed.inject(Store);

      spyOn(storeStub, 'select').and.callFake(selector => {
        return selector === authQuery.getAuthenticated ? hot('a', { a: true }) : hot('-');
      });
>>>>>>> 0a0e5f4ea7a502e8806c10498851f2ead1b6d01f

      const component = <AuthFacade>TestBed.inject(AuthFacade);
      expect(component.isAuthenticated$).toBeObservable(hot('a', { a: true }));
    });
  });

<<<<<<< HEAD
    describe('userName$', () => {
        it('should provide the authenticated user name from the stored session token', () => {
            const storeStub = TestBed.inject(Store);
            spyOn(storeStub, 'select').and.callFake((selector) => {
                return selector === authQuery.getUserName ?
                    hot('a', { a: 'user-name' }) : hot('-');
            });

            const component = TestBed.inject(AuthFacade);
            expect(component.userName$).toBeObservable(hot('a', { a: 'user-name' }));
        });
=======
  describe('user id', () => {
    it('should return a user id', () => {
      const storeStub = TestBed.inject(Store);
      const spy = spyOn(storeStub, 'select').and.callFake(selector => {
        return selector === authQuery.getUserId ? hot('a', { a: { uuid: 'booya' } }) : hot('-');
      });
      const component = <AuthFacade>TestBed.inject(AuthFacade);
      const result = component.userId$;
      expect(spy).toHaveBeenCalled();
      expect(result).toBeObservable(hot('a', { a: { uuid: 'booya' } }));
>>>>>>> 0a0e5f4ea7a502e8806c10498851f2ead1b6d01f
    });
  });

<<<<<<< HEAD
    describe('isAuthenticated$', () => {
        it('should provide the authenticated flag from state', () => {
            const storeStub = TestBed.inject(Store);

            spyOn(storeStub, 'select').and.callFake((selector) => {
                return selector === authQuery.getAuthenticated ?
                    hot('a', { a: true }) : hot('-');
            });

            const component = TestBed.inject(AuthFacade);
            expect(component.isAuthenticated$).toBeObservable(hot('a', { a: true }));
        });
=======
  describe('token', () => {
    it('should return a token', () => {
      const storeStub = TestBed.inject(Store);
      const spy = spyOn(storeStub, 'select').and.callFake(selector => {
        return selector === authQuery.getAccessToken ? hot('a', { a: { token: { accessToken: 'at' } } }) : hot('-');
      });
      const component = <AuthFacade>TestBed.inject(AuthFacade);
      const result = component.token$;
      expect(spy).toHaveBeenCalled();
      expect(result).toBeObservable(hot('a', { a: { token: { accessToken: 'at' } } }));
>>>>>>> 0a0e5f4ea7a502e8806c10498851f2ead1b6d01f
    });
  });

<<<<<<< HEAD
    describe('user id', () => {
        it('should return a user id', () => {
            const storeStub = TestBed.inject(Store);
            const spy = spyOn(storeStub, 'select').and.callFake((selector) => {
                return selector === authQuery.getUserId ?
                    hot('a', { a: { uuid: 'booya' } }) : hot('-');
            });
            const component = TestBed.inject(AuthFacade);
            const result = component.userId$;
            expect(spy).toHaveBeenCalled();
            expect(result).toBeObservable(hot('a', { a: { uuid: 'booya' } }))
        })
    })

    describe('token', () => {
        it('should return a token', () => {
            const storeStub = TestBed.inject(Store);
            const spy = spyOn(storeStub, 'select').and.callFake((selector) => {
                return selector === authQuery.getAccessToken ?
                    hot('a', { a: { token: { accessToken: 'at' } } }) : hot('-');
            });
            const component = TestBed.inject(AuthFacade);
            const result = component.token$;
            expect(spy).toHaveBeenCalled();
            expect(result).toBeObservable(hot('a', { a: { token: { accessToken: 'at' } } }))
        })
    })

    describe('trimble admin', () => {
        it('should return true', () => {
            const storeStub = TestBed.inject(Store);

            const spy = spyOn(storeStub, 'select').and.callFake((selector) => {
                return selector === authQuery.isTrimbleAdmin ?
                    hot('a', { a: true }) : hot('-');
            });

            const component = TestBed.inject(AuthFacade);
            const result = component.isTrimbleAdmin$;
            expect(spy).toHaveBeenCalled();
            expect(result).toBeObservable(hot('a', { a: true }))
        })
=======
  describe('trimble admin', () => {
    it('should return true', () => {
      const storeStub = TestBed.inject(Store);
>>>>>>> 0a0e5f4ea7a502e8806c10498851f2ead1b6d01f

      const spy = spyOn(storeStub, 'select').and.callFake(selector => {
        return selector === authQuery.isTrimbleAdmin ? hot('a', { a: true }) : hot('-');
      });

      const component = <AuthFacade>TestBed.inject(AuthFacade);
      const result = component.isTrimbleAdmin$;
      expect(spy).toHaveBeenCalled();
      expect(result).toBeObservable(hot('a', { a: true }));
    });
  });

<<<<<<< HEAD
    it('should dispatch a ClearSession action', () => {
        const storeStub = TestBed.inject(Store);
=======
  it('should dispatch a ClearSession action', () => {
    const storeStub = TestBed.inject(Store);
>>>>>>> 0a0e5f4ea7a502e8806c10498851f2ead1b6d01f

        const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

        const facade = new AuthFacade(storeStub);
        facade.clearSession();

        const action = dispatchSpy.calls.first().args[0];
        expect(action).toEqual(jasmine.any(ClearSession));
    });

<<<<<<< HEAD
    it('should dispatch a GetSession action', () => {
        const storeStub = TestBed.inject(Store);
=======
  it('should dispatch a GetSession action', () => {
    const storeStub = TestBed.inject(Store);
>>>>>>> 0a0e5f4ea7a502e8806c10498851f2ead1b6d01f

        const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

        const facade = new AuthFacade(storeStub);
        facade.getSession();

        const action = dispatchSpy.calls.first().args[0];
        expect(action).toEqual(jasmine.any(GetSession));
    });

<<<<<<< HEAD
    it('should dispatch a SetToken action with the current session token', () => {
        const storeStub = TestBed.inject(Store);
=======
  it('should dispatch a SetToken action with the current session token', () => {
    const storeStub = TestBed.inject(Store);
>>>>>>> 0a0e5f4ea7a502e8806c10498851f2ead1b6d01f

        const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

        const facade = new AuthFacade(storeStub);
        facade.setToken(<any>{});

        const action = dispatchSpy.calls.first().args[0];
        expect(action).toEqual(jasmine.any(SetToken));
    });

<<<<<<< HEAD
    it('should dispatch an AuthenticateMcaaToken action with the current authentication details', () => {
        const storeStub = TestBed.inject(Store);
=======
  it('should dispatch an AuthenticateMcaaToken action with the current authentication details', () => {
    const storeStub = TestBed.inject(Store);
>>>>>>> 0a0e5f4ea7a502e8806c10498851f2ead1b6d01f

        const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

        const facade = new AuthFacade(storeStub);
        facade.authenticateMcaaToken(<any>{}, <any>{});

        const action = dispatchSpy.calls.first().args[0];
        expect(action).toEqual(jasmine.any(AuthenticateMcaaToken));
    });

<<<<<<< HEAD
    it('should set alive to false when facade gets destroyed', () => {
        const facade = TestBed.inject(AuthFacade);

        facade.ngOnDestroy();
        expect(facade.alive).toBeFalsy();
    });
})
=======
  it('should set alive to false when facade gets destroyed', () => {
    const facade = <AuthFacade>TestBed.inject(AuthFacade);

    facade.ngOnDestroy();
    expect(facade.alive).toBeFalsy();
  });

  it('should dispatch a ClearToken action', () => {
    const storeStub = TestBed.inject(Store);

    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

    const facade = new AuthFacade(storeStub);
    facade.clearToken();

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(ClearToken));
  });

  it('should dispatch a Login action', () => {
    const storeStub = TestBed.inject(Store);

    const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();

    const facade = new AuthFacade(storeStub);
    facade.login(<any>{}, <any>{});

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(Login));
  });
});
>>>>>>> 0a0e5f4ea7a502e8806c10498851f2ead1b6d01f
