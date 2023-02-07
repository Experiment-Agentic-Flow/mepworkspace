import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { EstimateCreated, EstimatesActionTypes, SelectEstimate } from '@hcworkspace/ecui/shared/estimates/data-access';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import * as StylesActions from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import * as SymbolPointsActions from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { EMPTY, Observable, of } from 'rxjs';
import { ROUTE_PATHS } from '../app.constants';
import { SharedLayerStateService } from '../module-services/shared-layer-state.service';
import * as OrchestrationActions from './orchestration.actions';
import { OrchestrationEffects } from './orchestration.effects';
import { OrchestrationFacade } from './orchestration.facade';
import { ActionWithFeatureFlag } from './orchestration.reducer';
import { StateService, UserAppSettingManager, UserDataModelValue } from "@hcworkspace/ecui/shared/components";
import * as UserSettingsActions from '@hcworkspace/shared/platform/user-settings-data-access';

describe('OrchestrationEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const router: Router = <any>{
      navigate() {},
    };

    const orchestrationFacadeStub: OrchestrationFacade = <any>{
      get actionsWithFeatureFlag$() {
        return EMPTY;
      },
    };

    const sharedLayerStateServiceStub = <any>{
      featureLayers$: of(true),
    };

    const licenseFacadeStub: LicenseFacade = <any>{
      get featureFlagData$() {
        return EMPTY;
      },
    };

    const stateServiceStub = <any>{
      userSettings$ : of({
          id:'1',
          value: {
              addItemsToEstimateBrowser: { selectedCostLibraryId: '1', selectedCostCenterId: '1', selectedWbsHierarchyId: '1' },
              settings: { dontAskClipboardFF: false, Views: {} },
              itemsOrAssembliesSelections: [{ selectedCostLibraryId: '1', itemsSelected: true }],
          }
      }),
      saveUserSettings: () => { },
      updateUserSettings: () => { },
  };

    TestBed.configureTestingModule({
      providers: [
        OrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: OrchestrationFacade, useFactory: () => orchestrationFacadeStub },
        { provide: SharedLayerStateService, useFactory: () => sharedLayerStateServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(OrchestrationEffects);
    expect(effects).toBeTruthy();
  });

  describe('navigateToLandingPage$', () => {
    it('should redirect to libraries when the LoadUserSettingsSuccess action is dispatched', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      const projectCreated: any = UserSettingsActions.LoadUserSettingsSuccess;
      projectCreated.payload = { id: 'test' };
      actions$ = hot('--a', { a: projectCreated });

      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToLandingPage$.subscribe();
      getTestScheduler().flush();
      expect(router.navigate).toHaveBeenCalledWith([ROUTE_PATHS.ESTIMATES], { state: { waitForResolver: false } });
    });
    
    it('should redirect to last landing page', () => {
      const service: UserAppSettingManager = TestBed.inject(UserAppSettingManager);
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      const projectCreated: any = UserSettingsActions.LoadUserSettingsSuccess;
      projectCreated.payload = { id: 'test' };
      actions$ = hot('--a', { a: projectCreated });
      const serviceSpyOn = spyOn(service, 'getSettings');
      const userDataModelValue = {} as UserDataModelValue;
      userDataModelValue.selectedNavMenu = ROUTE_PATHS.LIBRARIES;
      serviceSpyOn.and.returnValue(of(userDataModelValue));
      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToLandingPage$.subscribe();
      getTestScheduler().flush();
      expect(router.navigate).toHaveBeenCalledWith([ROUTE_PATHS.LIBRARIES]);
    })
  });

  it('should dispatch checkNextActionWithFeatureFlag on doWorkBehindFeatureFlag action', () => {
    actions$ = hot('a', { a: OrchestrationActions.doWorkBehindFeatureFlag() });
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    expect(subject.doWorkBehindFeatureFlag$).toBeObservable(
      hot('a', { a: OrchestrationActions.checkNextActionWithFeatureFlag() })
    );
  });

  describe('handleWorkBehindFeatureFlag$', () => {
    it('should dispatch executeActionWithFeatureFlag on checkNextActionWithFeatureFlag action when an action with feature flag is not executed', () => {
      actions$ = hot('a', { a: OrchestrationActions.checkNextActionWithFeatureFlag() });

      const orchestrationFacade: OrchestrationFacade = TestBed.inject(OrchestrationFacade);
      const actionWithFeatureFlag: ActionWithFeatureFlag = {
        action: <any>{},
        flag: 'Flag',
        isExecuted: false,
      };
      spyOnProperty(orchestrationFacade, 'actionsWithFeatureFlag$').and.returnValue(of([actionWithFeatureFlag]));
      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.handleWorkBehindFeatureFlag$).toBeObservable(
        hot('a', { a: OrchestrationActions.executeActionWithFeatureFlag({ payload: actionWithFeatureFlag }) })
      );
    });

    it('should dispatch workBehindFeatureFlagDone on checkNextActionWithFeatureFlag action when all actions with feature flag are executed', () => {
      actions$ = hot('a', { a: OrchestrationActions.checkNextActionWithFeatureFlag() });

      const orchestrationFacade: OrchestrationFacade = TestBed.inject(OrchestrationFacade);
      const actionsWithFeatureFlag: ActionWithFeatureFlag[] = [
        {
          action: <any>{},
          flag: 'Flag1',
          isExecuted: true,
        },
        {
          action: <any>{},
          flag: 'Flag2',
          isExecuted: true,
        },
      ];
      spyOnProperty(orchestrationFacade, 'actionsWithFeatureFlag$').and.returnValue(of(actionsWithFeatureFlag));
      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.handleWorkBehindFeatureFlag$).toBeObservable(
        hot('a', { a: OrchestrationActions.workBehindFeatureFlagDone() })
      );
    });
  });

  describe('executeActionBehindFeatureFlag$', () => {
    it('should dispatch the action set on payload on executeActionWithFeatureFlag action when a flag is set to false', () => {
      const actionWithFeatureFlag: ActionWithFeatureFlag = {
        action: <any>{},
        flag: 'Test_Flag',
        isExecuted: true,
      };

      actions$ = hot('a', { a: OrchestrationActions.executeActionWithFeatureFlag({ payload: actionWithFeatureFlag }) });

      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);

      spyOnProperty(licenseFacade, 'featureFlagData$').and.returnValue(of(<any>{ Test_Flag: true }));
      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.executeActionBehindFeatureFlag$).toBeObservable(hot('a', { a: <any>{} }));
    });

    it('should dispatch checkNextActionWithFeatureFlag on executeActionWithFeatureFlag action when a flag is set to false', () => {
      const actionWithFeatureFlag: ActionWithFeatureFlag = {
        action: <any>{},
        flag: 'Test_Flag',
        isExecuted: false,
      };

      actions$ = hot('a', { a: OrchestrationActions.executeActionWithFeatureFlag({ payload: actionWithFeatureFlag }) });

      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureFlagData$').and.returnValue(of(<any>{ Test_Flag: false }));

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.executeActionBehindFeatureFlag$).toBeObservable(
        hot('a', { a: OrchestrationActions.checkNextActionWithFeatureFlag() })
      );
    });
  });

  describe('loadSymbolPoints$', () => {
    it('should dispatch checkNextActionWithFeatureFlag on loadsymbolPointsSuccess action', () => {
      actions$ = hot('a', {
        a: SymbolPointsActions.loadSymbolPointsSuccess,
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.loadSymbolPoints$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });

    it('should dispatch checkNextActionWithFeatureFlag on loadSymbolPointsFailure action', () => {
      actions$ = hot('a', {
        a: SymbolPointsActions.loadSymbolPointsFailure,
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.loadSymbolPoints$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });
  });

  describe('loadStyles$', () => {
    it('should dispatch checkNextActionWithFeatureFlag on loadStylesSuccess action', () => {
      actions$ = hot('a', {
        a: StylesActions.loadStylesSuccess,
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.loadStyles$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });

    it('should dispatch checkNextActionWithFeatureFlag on loadStylesError action', () => {
      actions$ = hot('a', {
        a: StylesActions.loadStylesError,
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.loadStyles$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });
  });

  describe('loadSelectedSymbolPointIds$', () => {
    it('should dispatch checkNextActionWithFeatureFlag on loadSelectedSymbolPointIdsSuccess action', () => {
      actions$ = hot('a', {
        a: SymbolPointsActions.loadSelectedSymbolPointIdsSuccess,
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.loadSelectedSymbolPointIds$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });

    it('should dispatch checkNextActionWithFeatureFlag on loadSelectedSymbolPointIdsFailure action', () => {
      actions$ = hot('a', {
        a: SymbolPointsActions.loadSelectedSymbolPointIdsFailure,
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.loadSelectedSymbolPointIds$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });
  });

  describe('initializeLayersForest$', () => {
    it('should dispatch checkNextActionWithFeatureFlag on initializeLayersForestSuccess action', () => {
      actions$ = hot('a', {
        a: LayersActions.initializeLayersForestSuccess,
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.initializeLayersForest$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });

    it('should dispatch checkNextActionWithFeatureFlag on initializeLayersForestFailure action', () => {
      actions$ = hot('a', {
        a: LayersActions.initializeLayersForestFailure,
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.initializeLayersForest$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });
  });

  describe('workBehindFeatureFlagDone$', () => {
    it('should dispatch loginAndCustomerSetupDone on workBehindFeatureFlagDone action', () => {
      actions$ = hot('a', {
        a: OrchestrationActions.workBehindFeatureFlagDone(),
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.workBehindFeatureFlagDone$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.loginAndCustomerSetupDone(),
        })
      );
    });
  });

  describe('selectOrCreateEstimate$', () => {
    it(`should dispatch ${LayersActions.initializeEstimateTree} action on ${EstimatesActionTypes.SelectEstimate}`, () => {
      actions$ = hot('a', { a: new SelectEstimate('123') });
      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.selectOrCreateEstimate$).toBeObservable(hot('a', { a: LayersActions.initializeEstimateTree() }));
    });

    it(`should dispatch ${LayersActions.initializeEstimateTree} action on ${EstimatesActionTypes.EstimateCreated}`, () => {
      actions$ = hot('a', { a: new EstimateCreated(undefined) });
      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.selectOrCreateEstimate$).toBeObservable(hot('a', { a: LayersActions.initializeEstimateTree() }));
    });
  });
});
