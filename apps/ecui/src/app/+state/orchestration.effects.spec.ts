import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { StateService, UserAppSettingManager } from '@hcworkspace/ecui/ui-common';
import { EstimateCreated, EstimatesActionTypes, SelectEstimate } from '@hcworkspace/ecui/shared/estimates/data-access';
import * as CompanySetupActions from './company-setup/company-setup.actions';
import { COMPANY_SETUP_FEATURE_KEY } from './company-setup/company-setup.reducer';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { USER_SETTINGS_FEATURE_KEY } from '@hcworkspace/shared/platform/user-settings-data-access';
import * as UserSettingsActions from '@hcworkspace/shared/platform/user-settings-data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { EMPTY, Observable, of } from 'rxjs';
import { ROUTE_PATHS } from '../app.constants';
import { OrchestrationEffects } from './orchestration.effects';

describe('OrchestrationEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const router: Router = <any>{
      navigate() {},
    };
    const licenseFacadeStub: LicenseFacade = <any>{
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
    it('should redirect to estimates when user settings and company setup are both complete', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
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
      });
      actions$ = hot('--a', { a: UserSettingsActions.LoadUserSettingsSuccess({ payload: { id: 'test' } }) });

      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToLandingPage$.subscribe();
      getTestScheduler().flush();
      expect(router.navigate).toHaveBeenCalledTimes(1);
      expect(router.navigate).toHaveBeenCalledWith([ROUTE_PATHS.ESTIMATES], { state: { waitForResolver: false } });
    });

    it('should not redirect to estimates before company setup is complete', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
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
      });
      actions$ = hot('--a', { a: UserSettingsActions.LoadUserSettingsSuccess({ payload: { id: 'test' } }) });

      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToLandingPage$.subscribe();
      getTestScheduler().flush();
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should redirect to estimates when company setup completes after user settings are already loaded', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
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
      });
      actions$ = hot('--a', { a: CompanySetupActions.importCompleted() });

      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToLandingPage$.subscribe();
      getTestScheduler().flush();
      expect(router.navigate).toHaveBeenCalledTimes(1);
      expect(router.navigate).toHaveBeenCalledWith([ROUTE_PATHS.ESTIMATES], { state: { waitForResolver: false } });
    });
  });

  describe('selectOrCreateEstimate$', () => {
    it('should dispatch initializeEstimateTree when SelectEstimate action is dispatched', () => {
      actions$ = hot('a', { a: new SelectEstimate('123') });
      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.selectOrCreateEstimate$).toBeObservable(hot('a', { a: LayersActions.initializeEstimateTree() }));
    });

    it('should dispatch initializeEstimateTree when EstimateCreated action is dispatched', () => {
      actions$ = hot('a', { a: new EstimateCreated(undefined) });
      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.selectOrCreateEstimate$).toBeObservable(hot('a', { a: LayersActions.initializeEstimateTree() }));
    });
  });
});
