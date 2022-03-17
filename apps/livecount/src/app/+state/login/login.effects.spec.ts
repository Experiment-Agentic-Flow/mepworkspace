import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, Observable, of } from 'rxjs';
import { hot } from 'jasmine-marbles';
import {
  LogoutSuccess,
  MepCredentialService,
  SetToken,
  GetSession,
  SessionAcquired,
  MepAuthenticateActionTypes,
} from '@hcworkspace/shared/mep-authenticate/data-access';

import { routerStub, windowStub } from 'apps/livecount/stubs/angularStubs';
import { mepCredentialServiceStub } from 'apps/livecount/stubs/servicesStubs';

import { LoginEffects } from './login.effects';
import {
  ClearCustomerState,
  clearLicenseState,
  CustomerFacade,
  CustomerSelected,
  loadFeatureFlagsFailure,
  newCustomerSelection,
  loadInitialFeatureFlags,
  sameCustomerSelection,
  loadLicenseSuccess,
  loadLicense,
} from '@hcworkspace/shared/mep-license-v3/data-access';
import { ROUTE_PATHS } from './../../app.constants';
import { EstimateActions, EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { ROUTER_NAVIGATED } from '@ngrx/router-store';
import { RequestLoadUserSettings } from '@hcworkspace/shared/user-settings/data-access';
import { loadScales } from '@hcworkspace/shared/scales/data-access';
import { ApplicationSettingsError, UpdateCompanySettingsLoading } from '@hcworkspace/application-settings';
import * as TermsActions from '@hcworkspace/shared/terms-of-service/data-access';
import { acceptedTermsSuccess, userHasAcceptedTerms } from '@hcworkspace/shared/terms-of-service/data-access';

describe('LoginEffects', () => {
  let actions$: Observable<any>;
  let effects: LoginEffects;

  const drawingFacadeStub: DrawingsFacade = <any>{
    selectedDrawing$: of(),
    allDrawings$: of([]),
  };

  const customerFacadeStub = <any>{
    sku$: EMPTY,
    get customer$() {
      return of({id:'test', licenseType: 1, sku: 'sku22'});
    },
  };

  const estimatesFacadeStub = <any>{
    selectedEstimate$: of({}),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        LoginEffects,
        { provide: Window, useFactory: () => windowStub },
        { provide: Router, useFactory: () => routerStub },
        { provide: MepCredentialService, useFactory: () => mepCredentialServiceStub },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(LoginEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  it('should redirect to the log out url on the "MepAuthenticateActionTypes.LOG_OUT_SUCCESS" action', () => {
    windowStub.location.href = 'current_location';

    actions$ = hot('a', { a: new LogoutSuccess(<any>{}) });
    const credentialsServiceStub = TestBed.inject(MepCredentialService);
    spyOnProperty(credentialsServiceStub, 'redirectUrl').and.returnValue('redirect_uri');

    effects.loggedOut$.subscribe(() => {
      expect(windowStub.location.href).toBe(
        mepCredentialServiceStub.logoutUrl + '?id_token_hint=undefined&post_logout_redirect_uri=redirect_uri'
      );
    });
  });

  it('should dispatch a clearCustomerState and clearLicenseState actions after the token has been set', () => {
    actions$ = hot('a', { a: new SetToken(<any>{}) });

    expect(effects.setToken$).toBeObservable(hot('(ab)', { a: ClearCustomerState(), b: clearLicenseState() }));
  });

  it('should dispatch CustomerSelected on NewCustomerSelection', () => {
    const customer = <any>{ accountId: '1234' };

    const subject: LoginEffects = TestBed.inject(LoginEffects);
    actions$ = hot('a', { a: newCustomerSelection({customer}) });

    expect(subject.customerSelection$).toBeObservable(hot('a', { a: CustomerSelected({customer}) }));
  });

  it(`should navigateto "${ROUTE_PATHS.JOBS}" route on sameCustomerSelection`, () => {
    actions$ = hot('a', { a: sameCustomerSelection() });

    const subject = TestBed.inject(LoginEffects);
    subject.sameCustomerSelection$.subscribe(() => {
      expectNavigatedTo(ROUTE_PATHS.JOBS);
    });
  });

  it(`should navigateto "${ROUTE_PATHS.JOBS}" route on [Orchestration] Navigate to home`, (done) => {
    actions$ = of({ type: '[Orchestration] Navigate to home' });

    effects.navigateToJobs$.subscribe(() => {
      expectNavigatedTo(ROUTE_PATHS.JOBS);
      done();
    });
  });

  it(`should navigateto "${ROUTE_PATHS.API_ERROR}" route on [Customer] No Customer Available`, (done) => {
    actions$ = of({ type: '[Customer] No Customer Available' });

    effects.noCustomers$.subscribe(() => {
      expectNavigatedTo(ROUTE_PATHS.API_ERROR);
      done();
    });
  });

  it(`should navigateto "${ROUTE_PATHS.REGION}" route on [Orchestration] Navigate to home`, (done) => {
    actions$ = of({ type: '[Orchestration] Navigate to region' });
    effects.navigateToRegion$.subscribe(() => {
      expectNavigatedTo(ROUTE_PATHS.REGION);
      done();
    });
  });


  it('should dispatch GetSession on loadLicenseSuccess action', () => {
    const subject: LoginEffects = TestBed.inject(LoginEffects);

    actions$ = hot('a', { a: loadLicenseSuccess });

    expect(subject.loadLicenseSuccess$).toBeObservable(hot('a', { a: new GetSession() }));
  });

  it('should call userHasAcceptedTerms$ when customer$ having values', () => {
    const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
    spyOnProperty(customerFacade, 'customer$').and.returnValue({ id: 'test', licenseType: 1 });

    actions$ = hot('(ab)', { a: userHasAcceptedTerms, b: acceptedTermsSuccess });
    const subject = TestBed.inject(LoginEffects);

    subject.userHasAcceptedTerms$.subscribe((data) => {
      expect(data.customerId).toEqual('test')
    });
  });

  it(`should dispatch loadInitialFeatureFlags and "${new RequestLoadUserSettings()}" on "${MepAuthenticateActionTypes.SessionAcquired
    } "`, () => {
      actions$ = hot('a', { a: new SessionAcquired() });
      expect(effects.sessionAcquired$).toBeObservable(
        hot('(abc)', {
          a: loadInitialFeatureFlags(),
          b: new RequestLoadUserSettings(),
          c: loadScales(),
        })
      );
    });

  it(`should navigate to "${ROUTE_PATHS.CUSTOMERS}" route on clearCustomerState`, () => {
    actions$ = hot('a', { a: ClearCustomerState() });

    const subject = TestBed.inject(LoginEffects);
    subject.clearCustomerState$.subscribe(() => {
      expectNavigatedTo(ROUTE_PATHS.CUSTOMERS);
    });
  });

  it(`should navigate to "${ROUTE_PATHS.DRAWINGS}" route on "${
    EstimateActions.selectEstimate({ id: '' }).type
  }"`, (done) => {
    actions$ = of({ type: EstimateActions.selectEstimate({ id: '' }).type });

    effects.navigateFromEstimateSelectedToDrawings$.subscribe(() => {
      expect(routerStub.navigate).toHaveBeenCalledWith([ROUTE_PATHS.DRAWINGS], { state: { waitForResolver: false } });
      done();
    });
  });

  it(`should navigate to "jobs/subjobs" route if selected estimate has subjob on "${
    EstimateActions.selectEstimate({ id: 'Est Id' }).type
  }"`, () => {
    const mockSubJobs = [
      {
        id: 'Sub Job Id',
        name: 'Sub Job Name',
      },
    ];
    const mockEstimate = {
      id: 'Est Id',
      name: 'Est Name',
      subJobs: mockSubJobs,
    };

    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(<any>mockEstimate);

    const subject = TestBed.inject(LoginEffects);
    subject.environmentFeatures.subJobs = true;

    actions$ = of({ type: EstimateActions.selectEstimate({ id: 'Est Id' }).type });

    subject.navigateFromEstimateSelectedToSubJobs$.subscribe(() => {
      expectNavigatedTo('jobs/subjobs');
    });
  });

  it('should redirect to api error page on loadFeatureFlagsFailure', () => {
    actions$ = hot('a', { a: loadFeatureFlagsFailure });

    const subject = TestBed.inject(LoginEffects);
    expect(subject.applicationSettingsError$).toBeObservable(
      hot('a', { a: new UpdateCompanySettingsLoading(false) })
    );
    expectNavigatedTo('apiError');
  });

  it('should redirect to api error page on application settings error', () => {
    actions$ = hot('a', { a: new ApplicationSettingsError('') });

    const subject = TestBed.inject(LoginEffects);
    expect(subject.applicationSettingsError$).toBeObservable(
      hot('a', { a: new UpdateCompanySettingsLoading(false) })
    );
    expectNavigatedTo('apiError');
  });

  describe('graphical-takeoff', () => {
    it('should not select a drawing if one is already selected on navigation to /graphical-takeoff', () => {
      const drawingsFacade = <any>TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = of([
        { id: 'id2', name: 'abc', order: 2, isDigitalDrawing: true },
        { id: 'id1', name: 'ABC', order: 1, isDigitalDrawing: true },
        { id: 'noDrawingId', name: 'No drawing', order: 1000000, isDigitalDrawing: true },
      ]);
      drawingsFacade.selectedDrawing$ = of({ id: 'id1' });

      const subject: LoginEffects = TestBed.inject(LoginEffects);
      const routerNavigatedAction = {
        type: ROUTER_NAVIGATED,
        payload: {
          routerState: {
            url: `/${ROUTE_PATHS.GRAPHICAL_TAKEOFF}`,
          },
        },
      };

      actions$ = hot('a', { a: routerNavigatedAction });

      expect(subject.selectDrawingGraphicalTakeoff$).toBeObservable(hot('-'));
    });

    it('should not select a drawing if the list of drawings is empty on navigation to /graphical-takeoff', () => {
      const drawingsFacade = <any>TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = of([]);
      drawingsFacade.selectedDrawing$ = of({ id: 'id1' });

      const subject: LoginEffects = TestBed.inject(LoginEffects);
      const routerNavigatedAction = {
        type: ROUTER_NAVIGATED,
        payload: {
          routerState: {
            url: `/${ROUTE_PATHS.GRAPHICAL_TAKEOFF}`,
          },
        },
      };

      actions$ = hot('a', { a: routerNavigatedAction });

      expect(subject.selectDrawingGraphicalTakeoff$).toBeObservable(hot('-'));
    });
  });

  it('should dispatch TermsActions.getAcceptanceTermsStatus on CustomerSelected action with getByTag payload set to true', () => {
    actions$ = hot('a', { a: CustomerSelected(<any>{}) });

    expect(effects.customerSelected$).toBeObservable(
      hot('a', { a: TermsActions.getAcceptanceTermsStatus('sku22', true) })
    );
  });

  function expectNavigatedTo(path: string) {
    expect(routerStub.navigate).toHaveBeenCalledWith([path]);
  }
});
