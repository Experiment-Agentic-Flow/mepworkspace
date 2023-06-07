import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { LoginOrchestrationEffects } from './login-orchestration.effects';
import { Router } from '@angular/router';
import { MepAuthenticateFacade, SetToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { hot } from 'jasmine-marbles';
import { HttpClient } from '@angular/common/http';
import { MockService } from 'ng-mocks';

describe('LoginOrchestrationEffects', () => {
  let actions$: Observable<any>;
  let effects: LoginOrchestrationEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, {
              logout: () => true,
            }),
        },
        provideMockActions(() => actions$),
      ],
      imports: [HttpClientTestingModule],
    });
    effects = TestBed.inject(LoginOrchestrationEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  it('should redirect to logout page if the user dont have access for viconext', () => {
    let response = ['test', 'data'];
    let http = TestBed.inject(HttpClient);
    const getSpy = spyOn(http, 'get').and.returnValue(of(response));

    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const logoutSpy = spyOn(mepAuthenticateFacade, 'logout').and.callFake(() => {});
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new SetToken({ token: 'dummyToken' } as any) });
    expect(subject.setToken$).toBeObservable(actions$ as any);
    expect(getSpy).toHaveBeenCalled();
    expect(logoutSpy).toHaveBeenCalled();
  });

  it('should redirect to takeoff manager page as default if the user has access for viconext', () => {
    const featureFlags = ['VicoNext_Access'];
    const httpClient = TestBed.inject(HttpClient);
    const httpClientGetSpy = spyOn(httpClient, 'get').and.returnValue(of(featureFlags));

    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    actions$ = hot('a', { a: new SetToken({ token: 'dummyToken' } as any) });

    expect(subject.setToken$).toBeObservable(actions$ as any);
    expect(httpClientGetSpy).toHaveBeenCalled();
    expect(routerSpy).toHaveBeenCalledWith(['graphical-takeoff']);
  });
});
