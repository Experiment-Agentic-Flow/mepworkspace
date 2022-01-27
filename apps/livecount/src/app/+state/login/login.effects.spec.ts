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
  ClearLicenseState,
  CustomerActionTypes,
  CustomerClaimAdded,
  CustomerFacade,
  CustomerSelected,
  FeatureFlagError,
  LicenseActionTypes,
  LicenseCheckedOut,
  NewCustomerSelection,
  RequestInitialFeatureFlags,
} from '@hcworkspace/shared/mep-license/data-access';
import { ROUTE_PATHS } from './../../app.constants';
import { EstimateActions, EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { ROUTER_NAVIGATED } from '@ngrx/router-store';
import { RequestLoadUserSettings } from '@hcworkspace/shared/user-settings/data-access';
import { loadScales } from '@hcworkspace/shared/scales/data-access';
import { ApplicationSettingsError, UpdateCompanySettingsLoading } from '@hcworkspace/application-settings';
import * as TermsActions from '@hcworkspace/shared/terms-of-service/data-access';

describe('LoginEffects', () => {
  let actions$: Observable<any>;
  let effects: LoginEffects;

  const drawingFacadeStub: DrawingsFacade = <any>{
    selectedDrawing$: of(),
    allDrawings$: of([]),
  };

  const customerFacadeStub = <any>{
    sku$: EMPTY,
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

  it(`should dispatch a ${CustomerActionTypes.ClearCustomerState} and ${LicenseActionTypes.ClearLicenseState} actions after the token has been set`, () => {
    actions$ = hot('a', { a: new SetToken(<any>{}) });

    expect(effects.setToken$).toBeObservable(hot('(ab)', { a: new ClearCustomerState(), b: new ClearLicenseState() }));
  });

  it('should dispatch CustomerSelected on NewCustomerSelection', () => {
    const customer = <any>{ accountId: '1234' };

    actions$ = hot('a', { a: new NewCustomerSelection(customer) });

    expect(effects.customerSelection$).toBeObservable(hot('a', { a: new CustomerSelected(customer) }));
  });

  it(`should navigateto "${ROUTE_PATHS.JOBS}" route on "${LicenseActionTypes.SameCustomerSelection}"`, (done) => {
    actions$ = of({ type: LicenseActionTypes.SameCustomerSelection });

    effects.sameCustomerSelection$.subscribe(() => {
      expectNavigatedTo(ROUTE_PATHS.JOBS);
      done();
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


  it('should dispatch GetSession on LicenseCheckedOut action', () => {
    const subject: LoginEffects = TestBed.inject(LoginEffects);

    actions$ = hot('a', { a: new LicenseCheckedOut(<any>{}) });

    expect(subject.checkSessionAcquired$).toBeObservable(hot('a', { a: new GetSession() }));
  });

  it(`should dispatch "${LicenseActionTypes.RequestInitialFeatureFlags}" and "${new RequestLoadUserSettings()}" on "${MepAuthenticateActionTypes.SessionAcquired
    } "`, () => {
      actions$ = hot('a', { a: new SessionAcquired() });
      expect(effects.fetchFlags$).toBeObservable(
        hot('(abc)', {
          a: new RequestInitialFeatureFlags(),
          b: new RequestLoadUserSettings(),
          c: loadScales(),
        })
      );
    });

  it(`should navigate to "${ROUTE_PATHS.CUSTOMERS}" route on "${CustomerActionTypes.ClearCustomerState}"`, (done) => {
    actions$ = of({ type: CustomerActionTypes.ClearCustomerState });

    effects.clearCustomerState$.subscribe(() => {
      expectNavigatedTo(ROUTE_PATHS.CUSTOMERS);
      done();
    });
  });

  it(`should navigate to "/jobs/subjobs" route on "${
    EstimateActions.selectEstimate({ id: '' }).type
  }"`, (done) => {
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

    const estimatesFacade = <any>TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(mockEstimate);

    actions$ = of({ type: EstimateActions.selectEstimate({ id: '' }).type });
    effects.environmentFeatures.subJobs = true;

    effects.navigateFromEstimateSelectedToDrawings$.subscribe(() => {
      expect(routerStub.navigate).toHaveBeenCalledWith([ROUTE_PATHS.DRAWINGS], { state: { waitForResolver: false } });
      done();
    });
  });

  it('should navigate to /jobs/subjobs route if selected estimate has subjob', () => {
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

    const estimatesFacade = <any>TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(mockEstimate);

    const subject: LoginEffects = TestBed.inject(LoginEffects);
    subject.environmentFeatures.subJobs = true;
    actions$ = of({ type: EstimateActions.selectEstimate({ id: '' }).type });

    subject.navigateFromEstimateSelectedToDrawings$.subscribe(() => {
      expect(routerStub.navigate).toHaveBeenCalledWith([ROUTE_PATHS.DRAWINGS], { state: { waitForResolver: false } });
    });
  });


  it(`should navigate to "${ROUTE_PATHS.DRAWINGS}" route on "${
    EstimateActions.selectEstimate({ id: '' }).type
  }"`, (done) => {
    const mockEstimate = {
      id: 'Est Id',
      name: 'Est Name',
      subJobs: [],
    };

    const estimatesFacade = <any>TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(mockEstimate);

    actions$ = of({ type: EstimateActions.selectEstimate({ id: '' }).type });
    effects.environmentFeatures.subJobs = false;

    effects.navigateFromEstimateSelectedToDrawings$.subscribe(() => {
      expect(routerStub.navigate).toHaveBeenCalledWith([ROUTE_PATHS.DRAWINGS], { state: { waitForResolver: false } });
      done();
    });
  });

  it('should redirect to api error page on feature flag error', () => {
    actions$ = hot('a', { a: new FeatureFlagError() });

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

  it('should dispatch TermsActions.getAcceptanceTermsStatus on CustomerClaimAdded action', () => {
    const subject: LoginEffects = TestBed.inject(LoginEffects);

    actions$ = hot('a', { a: new CustomerClaimAdded('sku') });

    expect(subject.getAcceptanceTermsStatus$).toBeObservable(
      hot('a', { a: TermsActions.getAcceptanceTermsStatus('sku') })
    );
  });

  function expectNavigatedTo(path: string) {
    expect(routerStub.navigate).toHaveBeenCalledWith([path]);
  }
});
