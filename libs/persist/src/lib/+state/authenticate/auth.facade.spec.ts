import { AuthFacade } from "./auth.facade";
import { Store } from "@ngrx/store";
import { empty, of } from "rxjs";
import { TestBed } from "@angular/core/testing";
import { authQuery } from "./auth.selectors";
import { cold, hot, getTestScheduler } from "jasmine-marbles";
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
        it('should dispatch an action to logout with the current session toke id', () => {
            const storeStub = TestBed.get(Store);
            const dispatchSpy = spyOn(storeStub, 'dispatch');
            spyOn(storeStub, 'select').and.callFake((selector) => {
                return selector === authQuery.getSessionToken ? 
                hot('a', { a: { uuid: 'token-uuid'} }) : hot('-');
            });

            const subject = <AuthFacade>TestBed.get(AuthFacade);
            subject.logout();
            getTestScheduler().flush();

            expect(dispatchSpy).toHaveBeenCalledWith(new Logout('token-uuid'));
        });
    });

    describe('userName$', () => {
        it('should provide the authenticated user name from the stored session token', () => {
            const storeStub = TestBed.get(Store);
            spyOn(storeStub, 'select').and.callFake((selector) => {
                return selector === authQuery.getSessionToken ? 
                hot('a', { a: { name: 'user-name' } }) : hot('-');
            });

            const subject = <AuthFacade>TestBed.get(AuthFacade);
            expect(subject.userName$).toBeObservable(hot('a', { a: 'user-name' }));
        });
    });

    describe('isAutenticated$', () => {
        it('should provide the authenticated flag from state', () => {
            const storeStub = TestBed.get(Store);

            spyOn(storeStub, 'select').and.callFake((selector) => {
                return selector === authQuery.getAuthenticated ? 
                hot('a', { a: true }) : hot('-');
            });

            const subject = <AuthFacade>TestBed.get(AuthFacade);
            expect(subject.isAuthenticated$).toBeObservable(hot('a', { a: true }));
        });
    });

    describe('userId$', () => {
        // it('Should return the userId from auth state', () => {
        //     let storeStub = {
        //         select(selector: (state) => any) {
        //             return selector({ auth: { token: { uuid: 'user-id-aaa', roles:['role1', 'role2'] } } });
        //         }
        //     };

        //     let subject = new AuthFacade(<any>storeStub);
        //     subject.userId$.subscribe(v => expect(v).toBe('user-id-aaa'));
        // });

        // it('should confirm the user is a trimble admin', () => {
        //     const storeStub = {
        //         select(selector: (state) => any) {
        //             return selector( { auth: { token: { roles: ['theron-admin']  }}});
        //         }
        //     }
        //     const subject = new AuthFacade(<any>storeStub);
        //     subject.isTrimbleAdmin$.subscribe(v => expect(v).toBe(true));
        // })
    });
})
