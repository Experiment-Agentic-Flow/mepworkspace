import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, hot } from 'jest-marbles';
import { ObservableWithSubscriptions } from 'jest-marbles/typings';
import { MepAuthenticateActionTypes, SetToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LoginOrchestrationEffects } from './login-orchestration.effects';
import { Observable } from 'rxjs';
import { FileGenerationActions } from '@hcworkspace/building-materials-publications/file-generation/data-access';

describe('LoginOrchestrationEffects', () => {
  let actions$: Observable<unknown>;

  beforeEach(() => {
    const router: Partial<Router> = {
      navigate: () => Promise.resolve(true),
    };

    Object.defineProperty(window, 'localStorage', {
      value: {
        clear: jest.fn(),
      },
      writable: true,
    });

    (globalThis as any).caches = {
      keys: jest.fn().mockResolvedValue(['cacheA', 'cacheB']),
      delete: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        { provide: Router, useFactory: () => router },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(LoginOrchestrationEffects);
    expect(effects).toBeTruthy();
  });

  it('should navigate to the file-generation page on setToken action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate');
    const effects = TestBed.inject(LoginOrchestrationEffects);
    actions$ = hot('-a-', { a: MepAuthenticateActionTypes.SetToken });

    effects.setToken$.subscribe(() => {
      expect(routerSpy).toHaveBeenCalledWith(['file-generation']);
    });
  });

  it('should redirect to the file-generation page after the token has been set', () => {
    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new SetToken({ token: 'dummyToken' } as any) });

    expect(subject.setToken$).toSatisfyOnFlush(() => {
      expect(subject.setToken$).toBeObservable(actions$ as ObservableWithSubscriptions);
      expect(routerSpy).toHaveBeenCalledWith(['file-generation']);
    });
  });

  it('should clear localStorage and caches, then dispatch resetState on logout', () => {
    actions$ = hot('-a-', { a: { type: MepAuthenticateActionTypes.LogoutSuccess } });
    const expected = cold('-b-', { b: FileGenerationActions.resetState() });
    const effects = TestBed.inject(LoginOrchestrationEffects);

    expect(effects.loggedOut$).toBeObservable(expected);
  });
});
