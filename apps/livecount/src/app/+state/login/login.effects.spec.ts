import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import {
  GetSession,
  MepAuthenticateActionTypes,
  SessionAcquired,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  applicationSettingsFailure,
  updateApplicationSettingsLoading,
} from '@hcworkspace/shared/application-settings/data-access';
import * as LayersAction from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { loadCompanyStyles } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { loadScales } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimateActions, EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { CustomerActions, CustomerFacade, LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer, TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import * as TermsActions from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { RequestLoadUserSettings } from '@hcworkspace/shared/platform/user-settings-data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { ROUTER_NAVIGATED } from '@ngrx/router-store';
import { routerStub } from 'apps/livecount/stubs/angularStubs';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ROUTE_PATHS } from './../../app.constants';
import { LoginEffects } from './login.effects';

describe('LoginEffects', () => {
  let actions$: Observable<any>;
  let customerFacade: CustomerFacade;

  const drawingFacadeStub: DrawingsFacade = <any>{
    selectedDrawing$: of(),
    allDrawings$: of([]),
  };
  let estimatesFacade: EstimatesFacade;

  beforeEach(() => {
    customerFacade = MockService(CustomerFacade);
    customerFacade.customer$ = EMPTY;
    customerFacade.sku$ = EMPTY;

    estimatesFacade = {
      selectedEstimate$: of({}),
    } as EstimatesFacade;

    TestBed.configureTestingModule({
      providers: [
        LoginEffects,
        { provide: Router, useFactory: () => routerStub },
        { provide: CustomerFacade, useValue: customerFacade },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should dispatch CustomerSelected on NewCustomerSelection', () => {
    const customer = <any>{ accountId: '1234' };

    const subject: LoginEffects = TestBed.inject(LoginEffects);
    actions$ = hot('a', { a: LicenseActions.newCustomerSelection({ customer }) });

    expect(subject.customerSelection$).toBeObservable(hot('a', { a: CustomerActions.CustomerSelected({ customer }) }));
  });

  it(`should navigateto "${ROUTE_PATHS.JOBS}" route on sameCustomerSelection`, () => {
    actions$ = hot('a', { a: LicenseActions.sameCustomerSelection() });

    const subject = TestBed.inject(LoginEffects);
    subject.sameCustomerSelection$.subscribe(() => {
      expectNavigatedTo(ROUTE_PATHS.JOBS);
    });
  });

  it(`should navigateto "${ROUTE_PATHS.JOBS}" route on [Orchestration] Navigate to home`, (done) => {
    actions$ = of({ type: '[Orchestration] Navigate to home' });

    const effects = TestBed.inject(LoginEffects);
    effects.navigateToJobs$.subscribe(() => {
      expectNavigatedTo(ROUTE_PATHS.JOBS);
      done();
    });
  });

  it(`should navigateto "${ROUTE_PATHS.INVALID_LICENSE}" route on [Customer] No Customer Available`, (done) => {
    actions$ = of({ type: '[Customer] No Customer Available' });

    const effects = TestBed.inject(LoginEffects);
    effects.noCustomers$.subscribe(() => {
      expectNavigatedTo(ROUTE_PATHS.INVALID_LICENSE);
      done();
    });
  });

  it(`should navigateto "${ROUTE_PATHS.REGION}" route on [Orchestration] Navigate to home`, (done) => {
    actions$ = of({ type: '[Orchestration] Navigate to region' });
    const effects = TestBed.inject(LoginEffects);
    effects.navigateToRegion$.subscribe(() => {
      expectNavigatedTo(ROUTE_PATHS.REGION);
      done();
    });
  });

  it('should dispatch GetSession on TermsActions.userHasAcceptedTerms action', () => {
    const subject: LoginEffects = TestBed.inject(LoginEffects);

    actions$ = hot('a', { a: TermsActions.userHasAcceptedTerms() });

    expect(subject.getSession$).toBeObservable(hot('a', { a: new GetSession() }));
  });

  it('should dispatch GetSession on TermsActions.acceptedTermsSuccess action', () => {
    const subject: LoginEffects = TestBed.inject(LoginEffects);

    actions$ = hot('a', { a: TermsActions.acceptedTermsSuccess() });

    expect(subject.getSession$).toBeObservable(hot('a', { a: new GetSession() }));
  });

  it('should call loadLicense$ on CustomerActions.CustomerSelected ', () => {
    const customer = { accountId: 'test', licenseType: 1 } as Customer;
    customerFacade.customer$ = of(customer);

    actions$ = hot('a', { a: CustomerActions.CustomerSelected({ customer }) });
    const subject = TestBed.inject(LoginEffects);

    expect(subject.loadLicense$).toBeObservable(
      hot('a', { a: LicenseActions.loadLicense({ customerId: customer.accountId, licenseType: customer.licenseType }) })
    );
  });

  it(`should dispatch loadInitialFeatureFlags and "${new RequestLoadUserSettings()}" on "${
    MepAuthenticateActionTypes.SessionAcquired
  } "`, () => {
    actions$ = hot('a', { a: new SessionAcquired() });
    const effects = TestBed.inject(LoginEffects);
    expect(effects.sessionAcquired$).toBeObservable(
      hot('(abcde)', {
        a: LicenseActions.loadInitialFeatureFlags(),
        b: new RequestLoadUserSettings(),
        c: loadScales(),
        d: LayersAction.initializeLayersForest(),
        e: loadCompanyStyles(),
      })
    );
  });

  it(`should navigate to "${ROUTE_PATHS.DRAWINGS}" route on "${
    EstimateActions.selectEstimate({ id: '' }).type
  }"`, (done) => {
    actions$ = of({ type: EstimateActions.selectEstimate({ id: '' }).type });

    const effects = TestBed.inject(LoginEffects);

    effects.navigateFromEstimateSelectedToDrawings$.subscribe(() => {
      expect(routerStub.navigate).toHaveBeenCalledWith([ROUTE_PATHS.DRAWINGS], { state: { waitForResolver: false } });
      done();
    });
  });

  it(`should navigate to "jobs/subjobs" route if selected estimate has subjob on EstimateActions.selectEstimate"`, (done) => {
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
    } as Estimate;

    estimatesFacade.selectedEstimate$ = of(mockEstimate);

    actions$ = of(EstimateActions.selectEstimate({ id: 'Est Id' }));
    environment.features.subJobs = true;

    const subject = TestBed.inject(LoginEffects);

    subject.navigateFromEstimateSelectedToSubJobs$.subscribe(() => {
      expectNavigatedTo('jobs/subjobs');
      done();
    });
  });

  it('should redirect to api error page on loadFeatureFlagsFailure', () => {
    actions$ = hot('a', { a: LicenseActions.loadFeatureFlagsFailure });

    const subject = TestBed.inject(LoginEffects);
    expect(subject.applicationSettingsError$).toBeObservable(
      hot('a', { a: updateApplicationSettingsLoading({ isApplicationSettingsPending: false }) })
    );
    expectNavigatedTo('apiError');
  });

  it('should redirect to api error page on application settings error', () => {
    actions$ = hot('a', { a: applicationSettingsFailure({ error: '' }) });

    const subject = TestBed.inject(LoginEffects);
    expect(subject.applicationSettingsError$).toBeObservable(
      hot('a', { a: updateApplicationSettingsLoading({ isApplicationSettingsPending: false }) })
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

  it('should dispatch TermsActions.getAcceptanceTermsStatus on LicenseActions.loadLicenseSuccess action with getByTag payload set to true', () => {
    customerFacade.customer$ = of({ accountId: 'test', licenseType: 1, sku: 'sku22' } as Customer);
    const trimbleLicense: TrimbleLicense = {
      id: 'id-license',
      accountName: 'account-name',
      features: [],
      accountId: 'account-id',
      uuid: 'uuid',
      expires: new Date(),
      productSku: '',
    };

    actions$ = hot('a', { a: LicenseActions.loadLicenseSuccess({ license: trimbleLicense }) });

    const effects = TestBed.inject(LoginEffects);

    expect(effects.getAcceptanceTermsStatus$).toBeObservable(
      hot('a', { a: TermsActions.getAcceptanceTermsStatus('sku22', true) })
    );
  });

  function expectNavigatedTo(path: string) {
    expect(routerStub.navigate).toHaveBeenCalledWith([path]);
  }
});
