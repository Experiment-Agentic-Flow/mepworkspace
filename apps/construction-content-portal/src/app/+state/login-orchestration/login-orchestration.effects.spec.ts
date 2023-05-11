import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { Observable, of } from 'rxjs';

import {
  GetSession,
  MepAuthenticateFacade,
  SessionAcquired,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade, LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';

import * as TermsActions from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { LoginOrchestrationEffects } from './login-orchestration.effects';

import * as FeatureFlagsData from '@hcworkspace/shared/feature-flags/model';
import * as LoginOrchestrationActions from '@hcworkspace/shared/application/login-orchestration/data-access';

describe('LoginOrchestrationEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const router: Router = {
      navigate: () => {},
    } as any;

    const customerFacadeStub = {
      get customer$() {
        return of();
      },
    } as any;

    const authenticateFacadeStub = {
      logout: () => {},
    } as any;

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => authenticateFacadeStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(LoginOrchestrationEffects);
    expect(effects).toBeTruthy();
  });

  it('should dispatch clearApplicationSettings on TermsActions.userHasAcceptedTerms action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: TermsActions.userHasAcceptedTerms() });

    expect(subject.clearApplicationSettings$).toBeObservable(
      hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() })
    );
  });

  it('should dispatch clearApplicationSettings on TermsActions.acceptedTermsSuccess action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: TermsActions.acceptedTermsSuccess() });

    expect(subject.clearApplicationSettings$).toBeObservable(
      hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() })
    );
  });

  it('should dispatch GetSession on clearApplicationSettings action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() });

    expect(subject.checkSessionAcquired$).toBeObservable(hot('a', { a: new GetSession() }));
  });

  it('should dispatch loadApplicationSettings on loadInitialFeatureFlagsSuccess action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    actions$ = hot('a', { a: LicenseActions.loadInitialFeatureFlagsSuccess({ flags: {} as any }) });
    expect(subject.loadSettings$).toBeObservable(
      hot('a', {
        a: ApplicationSettingsActionTypes.loadApplicationSettings(),
      })
    );
  });

  it('should dispatch updateApplicationSettingsLoading and loadFeatureFlagsByGroup on saveApplicationSettingsSuccess action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    const payload = {
      region: 'UK',
    };
    actions$ = hot('a', {
      a: ApplicationSettingsActionTypes.saveApplicationSettingsSuccess({ applicationSettings: payload } as any),
    });

    expect(subject.fetchFlagsByRegion$).toBeObservable(
      hot('(ab)', {
        a: LicenseActions.loadFeatureFlagsByGroup({ region: 'UK' }),
        b: ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
      })
    );
    expect(routerSpy).toHaveBeenCalledWith(['jobManagement']);
  });

  it('should dispatch loadInitialFeatureFlags on SessionAcquired action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new SessionAcquired() });

    expect(subject.loadFeatureFlags$).toBeObservable(hot('a', { a: LicenseActions.loadInitialFeatureFlags() }));
  });

  it('should dispatch loadApplicationSettings on loadInitialFeatureFlagsSuccess action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    const payload = FeatureFlagsData.initialFeatureData;

    actions$ = hot('a', { a: LicenseActions.loadInitialFeatureFlagsSuccess({} as any) });

    expect(subject.loadSettings$).toBeObservable(
      hot('a', { a: ApplicationSettingsActionTypes.loadApplicationSettings() })
    );
  });

  it('should dispatch sendGainsightInfo on saveApplicationSettingsSuccess action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    const payload = {
      region: 'UK',
    };
    actions$ = hot('a', {
      a: ApplicationSettingsActionTypes.saveApplicationSettingsSuccess({ applicationSettings: payload } as any),
    });

    expect(subject.dispatchGainSight$).toBeObservable(
      hot('(a)', {
        a: LoginOrchestrationActions.sendGainsightInfo(),
      })
    );
  });
});
