import { AuthFacade } from "./auth.facade";
import { Store } from "@ngrx/store";
import { empty } from "rxjs";
import { TestBed } from "@angular/core/testing";
import { authQuery } from "./auth.selectors";
import { hot, getTestScheduler } from "jasmine-marbles";
import { Logout } from "./actions/actions";

describe('AuthFacade', () => {

    beforeEach(() => {
        const storeStub = <any>{
            select(selector: any) { return empty(); },
            dispatch(action: any) { }
        }

        TestBed.configureTestingModule({
            imports: [],
            providers: [
                { provide: Store, useValue: storeStub }]
        });
    });

    describe('logout', () => {
        it('should dispatch an action to logout with the current session token id', () => {
            const storeStub = TestBed.get(Store);
            const dispatchSpy = spyOn(storeStub, 'dispatch');
            spyOn(storeStub, 'select').and.callFake((selector) => {
                return selector === authQuery.getSessionToken ? 
                hot('a', { a: { uuid: 'token-uuid'} }) : hot('-');
            });

            const component = <AuthFacade>TestBed.get(AuthFacade);
            component.logout();
            getTestScheduler().flush();

            expect(dispatchSpy).toHaveBeenCalledWith(new Logout('token-uuid'));
        });
    });

    describe('mcaaAuthDetails$', () => {
    
        it('should return the MCAA Auth details from the store', () => {

            const storeStub = TestBed.get(Store);
            spyOn(storeStub, 'select').and.callFake((selector) => {
                return selector === authQuery.getMcaaAuthDetails?
                hot('a', { a: 'mcaaDetails'  }) : hot('-');
            });

            const component = <AuthFacade>TestBed.get(AuthFacade);
            expect(component.mcaaAuthDetails$).toBeObservable(hot('a', { a: 'mcaaDetails' }));

        });
    });

    describe('userName$', () => {
        it('should provide the authenticated user name from the stored session token', () => {
            const storeStub = TestBed.get(Store);
            spyOn(storeStub, 'select').and.callFake((selector) => {
                return selector === authQuery.getUserName ? 
                hot('a', { a: 'user-name'  }) : hot('-');
            });

            const component = <AuthFacade>TestBed.get(AuthFacade);
            expect(component.userName$).toBeObservable(hot('a', { a: 'user-name' }));
        });
    });

    describe('isAuthenticated$', () => {
        it('should provide the authenticated flag from state', () => {
            const storeStub = TestBed.get(Store);

            spyOn(storeStub, 'select').and.callFake((selector) => {
                return selector === authQuery.getAuthenticated ? 
                hot('a', { a: true }) : hot('-');
            });

            const component = <AuthFacade>TestBed.get(AuthFacade);
            expect(component.isAuthenticated$).toBeObservable(hot('a', { a: true }));
        });
    });

    describe('user id', () => {
        it('should return a user id', () => {
            const storeStub = TestBed.get(Store);
            const spy = spyOn(storeStub, 'select').and.callFake( (selector) => {
                return selector === authQuery.getUserId ?
                hot('a', { a: { uuid: 'booya' }} ) : hot('-');
            });
            const component = <AuthFacade>TestBed.get(AuthFacade);
            const result = component.userId$;
            expect(spy).toHaveBeenCalled();
            expect(result).toBeObservable( hot('a', {a: {uuid: 'booya'}}) )
        }) 
    })

    describe('token', () => {
        it('should return a token', () => {
            const storeStub = TestBed.get(Store);
            const spy = spyOn(storeStub, 'select').and.callFake( (selector) => {
                return selector === authQuery.getAccessToken ?
                hot('a', { a: { token: {accessToken: 'at'}  }} ) : hot('-');
            });
            const component = <AuthFacade>TestBed.get(AuthFacade);
            const result = component.token$;
            expect(spy).toHaveBeenCalled();
            expect(result).toBeObservable( hot('a', { a: { token: {accessToken: 'at'}  }}   ) )
        }) 
    })

    describe('trimble admin', () => {
        it('should return true', () => {
            const storeStub = TestBed.get(Store);

            const spy = spyOn(storeStub, 'select').and.callFake( (selector) => {
                return selector === authQuery.isTrimbleAdmin ?
                hot('a', { a: true }) : hot('-');
            });

            const component = <AuthFacade>TestBed.get(AuthFacade);
            const result = component.isTrimbleAdmin$;
            expect(spy).toHaveBeenCalled();
            expect(result).toBeObservable( hot('a', {a: true }) )
        })
        
    });
})
