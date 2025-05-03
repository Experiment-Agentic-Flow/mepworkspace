import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { ObservableWithSubscriptions } from 'jest-marbles/typings';
import { MepAuthenticateActionTypes, SetToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LoginOrchestrationEffects } from './login-orchestration.effects';
import { Observable } from 'rxjs';

describe('LoginOrchestrationEffects', () => {
  let actions$: Observable<unknown>;

  beforeEach(() => {
    const router: Partial<Router> = {
      navigate: () => Promise.resolve(true),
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

  it('should navigate to the uploads on setToken action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate');
    const effects = TestBed.inject(LoginOrchestrationEffects);
    actions$ = hot('-a-', { a: MepAuthenticateActionTypes.SetToken });

    effects.setToken$.subscribe(() => {
      expect(routerSpy).toHaveBeenCalledWith(['uploads']);
    });
  });

  it('should redirect to the uploads page after the token has been set', () => {
    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new SetToken({ token: 'dummyToken' } as any) });

    expect(subject.setToken$).toSatisfyOnFlush(() => {
      expect(subject.setToken$).toBeObservable(actions$ as ObservableWithSubscriptions);
      expect(routerSpy).toHaveBeenCalledWith(['uploads']);
    });
  });
});
