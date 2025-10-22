import { Observable } from "rxjs";
import { Router } from "@angular/router";
import { TestBed } from "@angular/core/testing";
import { provideMockActions } from '@ngrx/effects/testing';
import { LoginOrchestrationEffects } from './login-orchestration.effects';
import { GetSession, MepAuthenticateActionTypes } from "@hcworkspace/shared-platform-mep-authenticate-data-access";
import { hot } from 'jest-marbles';
import { AdminAssistPortalRoutes } from "@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes";

describe('LoginOrchestrationEffects', () => {
    let actions$: Observable<any>;

    //#region Service Mocks

    const routerStub = {
        navigate: jest.fn()
    } as Partial<Router>;

    //#endregion

    //#region Unit Tests Setup

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                LoginOrchestrationEffects,
                { provide: Router, useFactory: () => routerStub },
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

    it('should navigate to home when LoginIsValid action is dispatched', () => {
        const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
        const action = { type: MepAuthenticateActionTypes.LoginIsValid };
        const router = TestBed.inject(Router);
        const navigateSpy = jest.spyOn(router, 'navigate');

        actions$ = hot('a', { a: action });

        subject.navigateToHomePage$.subscribe(() => {
          expect(navigateSpy).toHaveBeenCalledWith([AdminAssistPortalRoutes.home]);
        });
    });

    it('should navigate to home when AuthenticatedLogin action is dispatched', () => {
        const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
        const action = { type: MepAuthenticateActionTypes.AuthenticatedLogin };
        const router = TestBed.inject(Router);
        const navigateSpy = jest.spyOn(router, 'navigate');

        actions$ = hot('a', { a: action });

        subject.navigateToHomePage$.subscribe(() => {
          expect(navigateSpy).toHaveBeenCalledWith([AdminAssistPortalRoutes.home]);
        });
    });

    it('should navigate to home when SessionAcquired action is dispatched', () => {
        const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
        const action = { type: MepAuthenticateActionTypes.SessionAcquired };
        const router = TestBed.inject(Router);
        const navigateSpy = jest.spyOn(router, 'navigate');

        actions$ = hot('a', { a: action });

        subject.navigateToHomePage$.subscribe(() => {
          expect(navigateSpy).toHaveBeenCalledWith([AdminAssistPortalRoutes.home]);
        });
    });
    
    it('should dispatch GetSession on SetToken action', () => {
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const action = { type: MepAuthenticateActionTypes.SetToken };
    
          actions$ = hot('a', { a: action });
    
      expect(subject.getSession$).toBeObservable(hot('a', { a: new GetSession() }));
    });

    //#endregion
});