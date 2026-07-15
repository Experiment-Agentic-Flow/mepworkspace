import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { StateService, UserAppSettingManager } from '@hcworkspace/ecui/ui-common';
import { EstimateCreated, EstimatesActionTypes, SelectEstimate } from '@hcworkspace/ecui/shared/estimates/data-access';
import { COMPANY_SETUP_FEATURE_KEY } from './company-setup/company-setup.reducer';
import { APPLICATION_SETTINGS_FEATURE_KEY } from '@hcworkspace/shared/application-settings/data-access';
import * as ApplicationSettingsActions from '@hcworkspace/shared/application-settings/data-access';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { FeatureFlagsActions } from '@hcworkspace/shared/feature-flags/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { USER_SETTINGS_FEATURE_KEY } from '@hcworkspace/shared/platform/user-settings-data-access';
import * as UserSettingsActions from '@hcworkspace/shared/platform/user-settings-data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot, Scheduler } from 'jest-marbles';
import { EMPTY, Observable, of } from 'rxjs';
import { ROUTE_PATHS } from '../app.constants';
import * as OrchestrationActions from './orchestration.actions';
import { OrchestrationEffects } from './orchestration.effects';

describe('OrchestrationEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const router: Router = <any>{
      navigate() {},
    };
    const licenseFacadeStub: LicenseFacade = <any>{
      license$: EMPTY,
      get featureFlagData$() {
        return EMPTY;
      },
    };

    const stateServiceStub = <any>{
      userSettings$: of({
        id: '1',
        value: {
          addItemsToEstimateBrowser: {
            selectedCostLibraryId: '1',
            selectedCostCenterId: '1',
            selectedWbsHierarchyId: '1',
          },
          application: { dontAskClipboardFireFox: false},
          views: { pinnedViews: [], userViews: [], defaultViewId: "" },
          itemsOrAssembliesSelections: [{ selectedCostLibraryId: '1', itemsSelected: true }],
        },
      }),
      saveUserSettings: () => {},
      updateUserSettings: () => {},
    };

    TestBed.configureTestingModule({
      providers: [
        OrchestrationEffects,
        provideMockStore({
          initialState: {
            [USER_SETTINGS_FEATURE_KEY]: {
              isUserSettingsLoaded: false,
              settings: null,
            },
            [COMPANY_SETUP_FEATURE_KEY]: {
              costLibraryImportStatus: 'none',
              unitsImportStatus: 'none',
              importCompleted: false,
              showSpinner: false,
            },
            [APPLICATION_SETTINGS_FEATURE_KEY]: {
              applicationSettings: { region: null },
              isApplicationSettingsPending: false,
            },
          },
        }),
        { provide: Router, useFactory: () => router },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      const effects = TestBed.inject(OrchestrationEffects);
      expect(effects).toBeTruthy();
    });
  });

  describe('navigateToLandingPage$', () => {
    it.each([
      UserSettingsActions.LoadUserSettingsSuccess({ payload: { id: 'test' } }),
      UserSettingsActions.LoadUserSettingsFailure({ error: 'failed' }),
    ])('should navigate home when the current startup cycle completes', (userSettingsAction) => {
      const store = TestBed.inject<any>(Store);
      store.setState({
        [USER_SETTINGS_FEATURE_KEY]: {
          isUserSettingsLoaded: true,
          settings: { id: 'test' },
        },
        [COMPANY_SETUP_FEATURE_KEY]: {
          costLibraryImportStatus: 'completed',
          unitsImportStatus: 'completed',
          importCompleted: true,
          showSpinner: false,
        },
        [APPLICATION_SETTINGS_FEATURE_KEY]: {
          applicationSettings: { region: 'US' },
          isApplicationSettingsPending: false,
        },
      });
      actions$ = hot('a-b-c', {
        a: FeatureFlagsActions.loadInitialFeatureFlagsSuccess({ flags: {} as any }),
        b: userSettingsAction,
        c: FeatureFlagsActions.loadFeatureFlagsByGroupSuccess({ flags: {} as any }),
      });

      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.navigateToLandingPage$).toBeObservable(
        hot('----a', { a: OrchestrationActions.navigateToHome() })
      );
    });

    it('should ignore stale user-settings readiness from a previous customer', () => {
      const store = TestBed.inject<any>(Store);
      store.setState({
        [USER_SETTINGS_FEATURE_KEY]: {
          isUserSettingsLoaded: true,
          settings: { id: 'test' },
        },
        [COMPANY_SETUP_FEATURE_KEY]: {
          costLibraryImportStatus: 'completed',
          unitsImportStatus: 'completed',
          importCompleted: true,
          showSpinner: false,
        },
        [APPLICATION_SETTINGS_FEATURE_KEY]: {
          applicationSettings: { region: 'US' },
          isApplicationSettingsPending: true,
        },
      });
      actions$ = hot('a-b', {
        a: FeatureFlagsActions.loadInitialFeatureFlagsSuccess({ flags: {} as any }),
        b: FeatureFlagsActions.loadFeatureFlagsByGroupSuccess({ flags: {} as any }),
      });
      const next = jest.fn();

      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToLandingPage$.subscribe(next);
      Scheduler.get().flush();
      expect(next).not.toHaveBeenCalled();
    });

    it('should not navigate home before company setup is complete', () => {
      const store = TestBed.inject<any>(Store);
      store.setState({
        [USER_SETTINGS_FEATURE_KEY]: {
          isUserSettingsLoaded: true,
          settings: { id: 'test' },
        },
        [COMPANY_SETUP_FEATURE_KEY]: {
          costLibraryImportStatus: 'in-progress',
          unitsImportStatus: 'in-progress',
          importCompleted: false,
          showSpinner: true,
        },
        [APPLICATION_SETTINGS_FEATURE_KEY]: {
          applicationSettings: { region: 'US' },
          isApplicationSettingsPending: true,
        },
      });
      actions$ = hot('a-b-c', {
        a: FeatureFlagsActions.loadInitialFeatureFlagsSuccess({ flags: {} as any }),
        b: UserSettingsActions.LoadUserSettingsSuccess({ payload: { id: 'test' } }),
        c: FeatureFlagsActions.loadFeatureFlagsByGroupSuccess({ flags: {} as any }),
      });
      const next = jest.fn();

      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToLandingPage$.subscribe(next);
      Scheduler.get().flush();
      expect(next).not.toHaveBeenCalled();
    });

    it('should ignore grouped feature-flag success outside the startup cycle', () => {
      actions$ = hot('a', { a: FeatureFlagsActions.loadFeatureFlagsByGroupSuccess({ flags: {} as any }) });
      const next = jest.fn();

      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToLandingPage$.subscribe(next);
      Scheduler.get().flush();
      expect(next).not.toHaveBeenCalled();
    });

    it('should cancel the startup cycle when regional feature flags fail', () => {
      const store = TestBed.inject<any>(Store);
      store.setState({
        [USER_SETTINGS_FEATURE_KEY]: { isUserSettingsLoaded: true, settings: { id: 'test' } },
        [COMPANY_SETUP_FEATURE_KEY]: {
          costLibraryImportStatus: 'completed',
          unitsImportStatus: 'completed',
          importCompleted: true,
        },
        [APPLICATION_SETTINGS_FEATURE_KEY]: {
          applicationSettings: { region: 'US' },
          isApplicationSettingsPending: true,
        },
      });
      actions$ = hot('a-b-c-d', {
        a: FeatureFlagsActions.loadInitialFeatureFlagsSuccess({ flags: {} as any }),
        b: FeatureFlagsActions.loadFeatureFlagsFailure({ error: 'failed' }),
        c: UserSettingsActions.LoadUserSettingsSuccess({ payload: { id: 'test' } }),
        d: FeatureFlagsActions.loadFeatureFlagsByGroupSuccess({ flags: {} as any }),
      });
      const next = jest.fn();

      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToLandingPage$.subscribe(next);
      Scheduler.get().flush();
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('navigateToHome$', () => {
    it('should redirect to estimates and clear application settings pending state', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      const subject = TestBed.inject(OrchestrationEffects);
      actions$ = hot('a', { a: OrchestrationActions.navigateToHome() });

      expect(subject.navigateToHome$).toBeObservable(
        hot('a', {
          a: ApplicationSettingsActions.updateApplicationSettingsLoading({ isApplicationSettingsPending: false }),
        })
      );
      Scheduler.get().flush();
      expect(routerSpy).toHaveBeenCalledWith([ROUTE_PATHS.ESTIMATES], { state: { waitForResolver: false } });
    });
  });

  describe('fetchFlagsByRegionAndCustomerId$', () => {
    it.each([
      ApplicationSettingsActions.loadApplicationSettingsSuccess,
      ApplicationSettingsActions.saveApplicationSettingsSuccess,
    ])('should load regional feature flags and keep settings pending after %p', (successAction) => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of({ accountId: 'account-id' } as any);
      const subject = TestBed.inject(OrchestrationEffects);
      actions$ = hot('a', {
        a: successAction({ applicationSettings: { region: 'CA' } as any }),
      });

      expect(subject.fetchFlagsByRegionAndCustomerId$).toBeObservable(
        hot('(abc)', {
          a: OrchestrationActions.sendGainsightInfo(),
          b: FeatureFlagsActions.loadFeatureFlagsByGroups({
            groups: ['CA', 'account-id'],
            applicationSpecificFeatureFlags: null,
          }),
          c: ApplicationSettingsActions.updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
        })
      );
    });
  });

  describe('selectOrCreateEstimate$', () => {
    it('should dispatch initializeEstimateTree when SelectEstimate action is dispatched', () => {
      actions$ = hot('a', { a: new SelectEstimate('123') });
      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.selectOrCreateEstimate$).toBeObservable(hot('a', { a: LayersActions.loadLayerNodes() }));
    });

    it('should dispatch initializeEstimateTree when EstimateCreated action is dispatched', () => {
      actions$ = hot('a', { a: new EstimateCreated(undefined) });
      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.selectOrCreateEstimate$).toBeObservable(hot('a', { a: LayersActions.loadLayerNodes() }));
    });
  });
});
