import { Observable, of, ReplaySubject, throwError } from "rxjs";
import { Router } from "@angular/router";
import { TestBed } from "@angular/core/testing";
import { provideMockActions } from '@ngrx/effects/testing';
import { LoginOrchestrationEffects } from './login-orchestration.effects';
import { GetSession, MepAuthenticateActionTypes, MepAuthenticateFacade } from "@hcworkspace/shared-platform-mep-authenticate-data-access";
import { hot } from 'jest-marbles';
import { AdminAssistPortalRoutes } from "@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes";
import { AdminAssistService } from "../../services/admin-assist.service";
import { LoadUserProfile } from "./login-orchestration.actions";
import * as LoginOrchestrationActions from "./login-orchestration.actions";
import { UserProfile } from "../../models/user-profile.model";

describe('LoginOrchestrationEffects', () => {
    let actions$: Observable<any> | ReplaySubject<any>;
    let mockUserProfile = {
        userId: 1,
        emailAddress: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        userRoleTypes: ['Admin']
    } as UserProfile;

    //#region Service Mocks

    const routerStub = {
        navigate: jest.fn()
    } as Partial<Router>;

    const adminAssistServiceStub = {
        getInternalMe: jest.fn()
    };

    const mepAuthenticateFacadeStub = {
        logout: jest.fn()
    };

    //#endregion

    //#region Unit Tests Setup

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                LoginOrchestrationEffects,
                { provide: Router, useFactory: () => routerStub },
                { provide: AdminAssistService, useFactory: () => adminAssistServiceStub },
                { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
                provideMockActions(() => actions$)
            ]
        });
    });

    //#endregion

    //#region Tests

    it('should be created', () => {
        const effects = TestBed.inject(LoginOrchestrationEffects);
        expect(effects).toBeTruthy();
    });

    it('should dispatch GetSession when SetToken action is dispatched', () => {
        const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
        const action = { type: MepAuthenticateActionTypes.SetToken };
    
        actions$ = hot('a', { a: action });
    
        expect(subject.getSession$).toBeObservable(hot('a', { a: new GetSession() }));
    });

    it('should dispatch LoadUserProfile when LoginIsValid action is dispatched', () => {
        const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
        const action = { type: MepAuthenticateActionTypes.LoginIsValid };
    
        actions$ = hot('a', { a: action });
    
        expect(subject.checkIfUserIsInternal$).toBeObservable(hot('a', { a: new LoadUserProfile() }));
    });

    it('should dispatch LoadUserProfile when AuthenticatedLogin action is dispatched', () => {
        const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
        const action = { type: MepAuthenticateActionTypes.AuthenticatedLogin };
    
        actions$ = hot('a', { a: action });
    
        expect(subject.checkIfUserIsInternal$).toBeObservable(hot('a', { a: new LoadUserProfile() }));
    });

    it('should dispatch LoadUserProfile when SessionAcquired action is dispatched', () => {
        const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
        const action = { type: MepAuthenticateActionTypes.SessionAcquired };
    
        actions$ = hot('a', { a: action });
    
        expect(subject.checkIfUserIsInternal$).toBeObservable(hot('a', { a: new LoadUserProfile() }));
    });

    it('should navigate to home page when LoadUserProfileSuccess action is dispatched', () => {
        const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
        const action = new LoginOrchestrationActions.LoadUserProfileSuccess(mockUserProfile);
        const router = TestBed.inject(Router);
        const navigateSpy = jest.spyOn(router, 'navigate');

        actions$ = hot('a', { a: action });

        subject.navigateToHomePage$.subscribe(() => {
          expect(navigateSpy).toHaveBeenCalledWith([AdminAssistPortalRoutes.Home]);
        });
    });

    it('should navigate to Transition page when LoadUserProfileFailure action is dispatched', () => {
        const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
        const action = new LoginOrchestrationActions.LoadUserProfileFailure('Error');
        const router = TestBed.inject(Router);
        const navigateSpy = jest.spyOn(router, 'navigate');

        actions$ = hot('a', { a: action });

        subject.logout$.subscribe(() => {
          expect(navigateSpy).toHaveBeenCalledWith([AdminAssistPortalRoutes.Transition]);
        });
    });

    it('should navigate to Transition page when GetSessionError action is dispatched', () => {
        const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
        const action = { type: MepAuthenticateActionTypes.GetSessionError };
        const router = TestBed.inject(Router);
        const navigateSpy = jest.spyOn(router, 'navigate');

        actions$ = hot('a', { a: action });

        subject.logout$.subscribe(() => {
          expect(navigateSpy).toHaveBeenCalledWith([AdminAssistPortalRoutes.Transition]);
        });
    });

    describe('loadUserProfile$', () => {
        it('should dispatch the LoadUserProfileSuccess action when user profile load', () => {
            actions$ = of(new LoginOrchestrationActions.LoadUserProfile());

            const emits = [];
            const adminAssistService = TestBed.inject(AdminAssistService);
            const getInternalMeSpy = jest.spyOn(adminAssistService, 'getInternalMe').mockReturnValue(of(mockUserProfile));

            const effect = TestBed.inject(LoginOrchestrationEffects);
            effect.loadUserProfile$.subscribe((result) => {
                emits.push(result);
            });

            expect(getInternalMeSpy).toHaveBeenCalled();
            expect(emits[0]).toStrictEqual(new LoginOrchestrationActions.LoadUserProfileSuccess(mockUserProfile));
        });

        it('should dispatch the LoadUserProfileFailure action when user profile load fails', () => {
            actions$ = of(new LoginOrchestrationActions.LoadUserProfile());

            const emits = [];
            const adminAssistService = TestBed.inject(AdminAssistService);
            const getInternalMeSpy = jest.spyOn(adminAssistService, 'getInternalMe').mockReturnValue(throwError('Error'));

            const effect = TestBed.inject(LoginOrchestrationEffects);
            effect.loadUserProfile$.subscribe((result) => {
                emits.push(result);
            });

            expect(getInternalMeSpy).toHaveBeenCalled();
            expect(emits[0]).toStrictEqual(new LoginOrchestrationActions.LoadUserProfileFailure('Error'));
        });
    });
    
    //#endregion
});