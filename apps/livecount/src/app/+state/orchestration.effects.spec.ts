import { inject, TestBed } from '@angular/core/testing';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { JobActions, LivecountJobsFacade } from '@hcworkspace/livecount/jobs/data-access';
import { LivecountProjectsActions } from '@hcworkspace/livecount/projects/data-access';
import {
  clearApplicationSettings,
  loadApplicationSettings,
  loadApplicationSettingsSuccess,
  saveApplicationSettingsSuccess,
  selectRegionForApplicationSettings,
  updateApplicationSettingsLoading,
} from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import * as LoginOrchestrationActions from '@hcworkspace/shared/application/login-orchestration/data-access';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import * as AnnotationsActions from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  RefreshDrawings,
  UpdateCustomerForDrawingsOfEstimate,
  UpdateCustomerForDrawingsOfEstimateSuccess,
} from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimateActions, EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import * as SymbolPointsActions from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { LicenseActions, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import * as OrchestrationActions from './orchestration.actions';
import { OrchestrationEffects } from './orchestration.effects';
import { OrchestrationFacade } from './orchestration.facade';
import { ActionWithFeatureFlag } from './orchestration.reducer';

describe('OrchestrationEffects', () => {
  let actions$: Observable<any>;
  let estimatesFacade: EstimatesFacade;
  let licenseFacade: LicenseFacade;
  let orchestrationFacade: OrchestrationFacade;
  let livecountJobsFacade: LivecountJobsFacade;

  beforeEach(() => {
    actions$ = undefined;

    estimatesFacade = MockService(EstimatesFacade);

    licenseFacade = MockService(LicenseFacade, {
      featureFlagData$: EMPTY,
      license$: of(undefined),
    });

    orchestrationFacade = MockService(OrchestrationFacade, {
      actionsWithFeatureFlag$: EMPTY,
    });

    livecountJobsFacade = MockService(LivecountJobsFacade, {
      pendingJob$: EMPTY,
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        OrchestrationEffects,
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: LicenseFacade, useValue: licenseFacade },
        { provide: OrchestrationFacade, useValue: orchestrationFacade },
        { provide: LivecountJobsFacade, useValue: livecountJobsFacade },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', inject([OrchestrationEffects], (service: OrchestrationEffects) => {
    expect(service).toBeTruthy();
  }));

  describe('loadSettings$', () => {
    it('should dispatch LoadCompanySettings action on loadInitialFeatureFlagsSuccess', () => {
      actions$ = hot('a', { a: LicenseActions.loadInitialFeatureFlagsSuccess });
      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.loadSettings$).toBeObservable(hot('a', { a: loadApplicationSettings() }));
    });
  });

  describe('clearCompanySettings$', () => {
    it('should dispatch ClearCompanySettings on loadLicenseSuccess action', () => {
      const subject = TestBed.inject(OrchestrationEffects);
      actions$ = hot('a', { a: LicenseActions.loadLicenseSuccess });
      expect(subject.clearCompanySettings$).toBeObservable(hot('a', { a: clearApplicationSettings() }));
    });
  });

  describe('companySettingsLoadedOrSaved$', () => {
    it('should dispatch LoadFeatureFlagsByGroup and UpdateCompanySettingsLoading on CompanySettingsLoaded action', () => {
      licenseFacade.license$ = of({ accountId: 'test-customer-id' } as TrimbleLicense);

      const region = 'UK';
      actions$ = hot('a', {
        a: loadApplicationSettingsSuccess({ applicationSettings: { region } as ApplicationSettings }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.companySettingsLoadedOrSaved$).toBeObservable(
        hot('(abc)', {
          a: LoginOrchestrationActions.sendGainsightInfo(),
          b: LicenseActions.loadFeatureFlagsByGroups({ groups: [region, 'test-customer-id'] }),
          c: updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
        })
      );
    });

    it('should dispatch LoadFeatureFlagsByGroup and UpdateCompanySettingsLoading on CompanySettingsSaved action', () => {
      const subject = TestBed.inject(OrchestrationEffects);

      const region = 'UK';
      actions$ = hot('a', {
        a: saveApplicationSettingsSuccess({ applicationSettings: { region } as CompanySettings }),
      });

      expect(subject.companySettingsLoadedOrSaved$).toBeObservable(
        hot('(abc)', {
          a: LoginOrchestrationActions.sendGainsightInfo(),
          b: LicenseActions.loadFeatureFlagsByGroups({ groups: [region, undefined] }),
          c: updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
        })
      );
    });
  });

  describe('selectRegion$', () => {
    it('should dispatch navigateToRegion action on SelectRegionForCompanySettings', () => {
      const subject = TestBed.inject(OrchestrationEffects);
      const settings: ApplicationSettings = {} as ApplicationSettings;
      actions$ = hot('a', { a: selectRegionForApplicationSettings({ applicationSettings: settings }) });
      expect(subject.selectRegion$).toBeObservable(hot('a', { a: OrchestrationActions.navigateToRegion() }));
    });
  });

  describe('updateCompanySettingsLoading$', () => {
    it('should dispatch UpdateCompanySettingsLoading action on navigateToHome', () => {
      const subject = TestBed.inject(OrchestrationEffects);
      actions$ = hot('a', { a: OrchestrationActions.navigateToHome });
      expect(subject.updateCompanySettingsLoading$).toBeObservable(
        hot('a', { a: updateApplicationSettingsLoading({ isApplicationSettingsPending: false }) })
      );
    });
  });

  describe('loginAndCustomerSetupDone$', () => {
    it('should dispatch navigateToHome on loginAndCustomerSetupDone action', () => {
      actions$ = hot('a', {
        a: OrchestrationActions.loginAndCustomerSetupDone(),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.loginAndCustomerSetupDone$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.navigateToHome(),
        })
      );
    });
  });

  it('should dispatch checkNextActionWithFeatureFlag on doWorkBehindFeatureFlag action', () => {
    actions$ = hot('a', { a: OrchestrationActions.doWorkBehindFeatureFlag() });
    const subject = TestBed.inject(OrchestrationEffects);

    expect(subject.doWorkBehindFeatureFlag$).toBeObservable(
      hot('a', { a: OrchestrationActions.checkNextActionWithFeatureFlag() })
    );
  });

  describe('handleWorkBehindFeatureFlag$', () => {
    it('should dispatch executeActionWithFeatureFlag on checkNextActionWithFeatureFlag action when an action with feature flag is not executed', () => {
      actions$ = hot('a', { a: OrchestrationActions.checkNextActionWithFeatureFlag() });

      const actionWithFeatureFlag: ActionWithFeatureFlag = {
        action: <any>{},
        flag: 'Flag',
        isExecuted: false,
      };
      orchestrationFacade.actionsWithFeatureFlag$ = of([actionWithFeatureFlag]);
      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.handleWorkBehindFeatureFlag$).toBeObservable(
        hot('a', { a: OrchestrationActions.executeActionWithFeatureFlag({ payload: actionWithFeatureFlag }) })
      );
    });

    it('should dispatch workBehindFeatureFlagDone on checkNextActionWithFeatureFlag action when all actions with feature flag are executed', () => {
      actions$ = hot('a', { a: OrchestrationActions.checkNextActionWithFeatureFlag() });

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
      orchestrationFacade.actionsWithFeatureFlag$ = of(actionsWithFeatureFlag);
      const subject = TestBed.inject(OrchestrationEffects);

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

      licenseFacade.featureFlagData$ = of(<any>{ Test_Flag: true });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.executeActionBehindFeatureFlag$).toBeObservable(hot('a', { a: <any>{} }));
    });

    it('should dispatch checkNextActionWithFeatureFlag on executeActionWithFeatureFlag action when a flag is set to false', () => {
      const actionWithFeatureFlag: ActionWithFeatureFlag = {
        action: <any>{},
        flag: 'Test_Flag',
        isExecuted: false,
      };

      actions$ = hot('a', { a: OrchestrationActions.executeActionWithFeatureFlag({ payload: actionWithFeatureFlag }) });

      licenseFacade.featureFlagData$ = of(<any>{ Test_Flag: false });

      const subject = TestBed.inject(OrchestrationEffects);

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

      const subject = TestBed.inject(OrchestrationEffects);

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

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.loadSymbolPoints$).toBeObservable(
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

      const subject = TestBed.inject(OrchestrationEffects);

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

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.loadSelectedSymbolPointIds$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });
  });

  describe('loadCompanySelectedSymbolPointIds$', () => {
    it('should dispatch checkNextActionWithFeatureFlag on loadCompanySelectedSymbolPointIdsSuccess action', () => {
      actions$ = hot('a', {
        a: SymbolPointsActions.loadCompanySelectedSymbolPointIdsSuccess,
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.loadCompanySelectedSymbolPointIds$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });

    it('should dispatch checkNextActionWithFeatureFlag on loadCompanySelectedSymbolPointIdsFailure action', () => {
      actions$ = hot('a', {
        a: SymbolPointsActions.loadCompanySelectedSymbolPointIdsFailure,
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.loadCompanySelectedSymbolPointIds$).toBeObservable(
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

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.workBehindFeatureFlagDone$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.loginAndCustomerSetupDone(),
        })
      );
    });
  });

  describe('loginAndCustomerSetupDone$', () => {
    it('should dispatch navigateToHome on loginAndCustomerSetupDone action', () => {
      actions$ = hot('a', {
        a: OrchestrationActions.loginAndCustomerSetupDone(),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.loginAndCustomerSetupDone$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.navigateToHome(),
        })
      );
    });
  });

  describe('selectEstimate$', () => {
    it(`should dispatch ${LayersActions.initializeEstimateTree} and ${AnnotationsActions.updateCurrentAdderOrElevationValue} actions on ${EstimateActions.selectEstimate}`, () => {
      actions$ = hot('a', { a: EstimateActions.selectEstimateSuccess({ estimate: { id: 'some-id' } as Estimate }) });
      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.selectEstimate$).toBeObservable(
        cold('(ab)', {
          a: LayersActions.initializeEstimateTree(),
          b: AnnotationsActions.updateCurrentAdderOrElevationValue(null),
        })
      );
    });
  });

  describe('selectNextEstimate$', () => {
    it('should update customer for drawings of selected estimate', () => {
      estimatesFacade.selectedEstimate$ = of({ id: 'test-estimateId' } as Estimate);
      actions$ = hot('a', { a: EstimateActions.selectNextEstimate() });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.selectNextEstimate$).toBeObservable(
        hot('a', { a: new UpdateCustomerForDrawingsOfEstimate('test-estimateId') })
      );
    });
  });

  describe('updateCustomerForDrawingsOfEstimateSuccess$', () => {
    it('should refresh drawings if at least one drawing was updated for the selected estimate', () => {
      estimatesFacade.selectedEstimate$ = of({ id: 'test-estimateId' } as Estimate);
      actions$ = hot('a', { a: new UpdateCustomerForDrawingsOfEstimateSuccess('test-estimateId', 1) });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.updateCustomerForDrawingsOfEstimateSuccess$).toBeObservable(
        hot('a', { a: new RefreshDrawings('test-estimateId') })
      );
    });

    it('should not refresh drawings if no drawings were updated', () => {
      estimatesFacade.selectedEstimate$ = of({ id: 'test-estimateId' } as Estimate);
      actions$ = hot('a', { a: new UpdateCustomerForDrawingsOfEstimateSuccess('test-estimateId', 0) });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.updateCustomerForDrawingsOfEstimateSuccess$).toBeObservable(hot('-'));
    });

    it('should not refresh drawings if no estimate is selected', () => {
      estimatesFacade.selectedEstimate$ = of(null);
      actions$ = hot('a', { a: new UpdateCustomerForDrawingsOfEstimateSuccess('test-estimateId', 1) });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.updateCustomerForDrawingsOfEstimateSuccess$).toBeObservable(hot('-'));
    });

    it('should not refresh drawings if selected estimate is different', () => {
      estimatesFacade.selectedEstimate$ = of({ id: 'NOT-test-estimateId' } as Estimate);
      actions$ = hot('a', { a: new UpdateCustomerForDrawingsOfEstimateSuccess('test-estimateId', 1) });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.updateCustomerForDrawingsOfEstimateSuccess$).toBeObservable(hot('-'));
    });
  });

  describe('createProjectFromJobCreation$', () => {
    it('should dispatch a createProjectFromJobCreation action when manageJobWithNewProject is dispatched', () => {
      actions$ = hot('a', {
        a: JobActions.manageJobWithNewProject({
          pendingJob: <any>{ name: 'test' },
        }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.createProjectFromJobCreation$).toBeObservable(
        hot('a', {
          a: LivecountProjectsActions.createProjectFromJobCreation('test'),
        })
      );
    });
  });

  describe('failedCreateProjectFromJobCreation$', () => {
    it('should dispatch a failedCreateProjectFromJobCreation action when createProjectError is dispatched', () => {
      actions$ = hot('a', {
        a: ProjectsActions.createProjectError(),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.failedCreateProjectFromJobCreation$).toBeObservable(
        hot('a', {
          a: JobActions.failedProjectCreationFromManageJob(),
        })
      );
    });
  });

  describe('createJobWhenNewProjectWasCreated$', () => {
    it('should dispatch actions to selectProject and createEstimate when createJobWhenNewProjectWasCreated is dispatched', () => {
      const livecountJobsFacade = TestBed.inject(LivecountJobsFacade);
      livecountJobsFacade.pendingJob$ = of(<any>{ projectId: 'test' });

      actions$ = hot('a', {
        a: LivecountProjectsActions.createProjectFromJobCreationSuccess({ id: 'test', name: 'test', rootId: 'test' }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.createJobWhenNewProjectWasCreated$).toBeObservable(
        hot('(ab)', {
          a: ProjectsActions.selectProject('test'),
          b: EstimateActions.createEstimate({ estimate: <any>{ projectId: 'test' } }),
        })
      );
    });
  });
});
