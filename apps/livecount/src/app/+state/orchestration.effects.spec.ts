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
  refreshDrawings,
  updateCustomerForDrawingsOfEstimate,
  updateCustomerForDrawingsOfEstimateSuccess,
} from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimateActions, EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { LicenseActions, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import * as OrchestrationActions from './orchestration.actions';
import { OrchestrationEffects } from './orchestration.effects';
import {FeatureFlagsActions} from '@hcworkspace/shared/feature-flags/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';


describe('OrchestrationEffects', () => {
  let actions$: Observable<any>;
  let estimatesFacade: EstimatesFacade;
  let licenseFacade: LicenseFacade;
  let livecountJobsFacade: LivecountJobsFacade;
  const mepToastServiceStub = MockService(MepToastService);

  beforeEach(() => {
    actions$ = undefined;

    estimatesFacade = MockService(EstimatesFacade);

    licenseFacade = MockService(LicenseFacade, {      
      license$: of(undefined),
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
        { provide: LivecountJobsFacade, useValue: livecountJobsFacade },
        { provide: MepToastService, useValue: mepToastServiceStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', inject([OrchestrationEffects], (service: OrchestrationEffects) => {
    expect(service).toBeTruthy();
  }));

  describe('loadSettings$', () => {
    it('should dispatch LoadCompanySettings action on loadInitialFeatureFlagsSuccess', () => {
      actions$ = hot('a', { a: FeatureFlagsActions.loadInitialFeatureFlagsSuccess });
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
          b: FeatureFlagsActions.loadFeatureFlagsByGroups({ groups: [region, 'test-customer-id'], applicationSpecificFeatureFlags: null }),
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
          b: FeatureFlagsActions.loadFeatureFlagsByGroups({ groups: [region, undefined], applicationSpecificFeatureFlags: null }),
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

  describe('loadFeatureFlagsByGroupSuccess', () => {
    it('should dispatch loginAndCustomerSetupDone action on loadFeatureFlagsByGroupSuccess', () => {
      actions$ = hot('a', { a: FeatureFlagsActions.loadFeatureFlagsByGroupSuccess });
      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.loadFeatureFlagsByGroupSuccess$).toBeObservable(
        hot('a', { a: OrchestrationActions.loginAndCustomerSetupDone() })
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
        hot('a', { a: updateCustomerForDrawingsOfEstimate({ estimateId: 'test-estimateId' }) })
      );
    });
  });

  describe('updateCustomerForDrawingsOfEstimateSuccess$', () => {
    it('should refresh drawings if at least one drawing was updated for the selected estimate', () => {
      estimatesFacade.selectedEstimate$ = of({ id: 'test-estimateId' } as Estimate);
      actions$ = hot('a', {
        a: updateCustomerForDrawingsOfEstimateSuccess({ estimateId: 'test-estimateId', drawingsUpdatedCount: 1 }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.updateCustomerForDrawingsOfEstimateSuccess$).toBeObservable(
        hot('a', { a: refreshDrawings({ estimateId: 'test-estimateId' }) })
      );
    });

    it('should not refresh drawings if no drawings were updated', () => {
      estimatesFacade.selectedEstimate$ = of({ id: 'test-estimateId' } as Estimate);
      actions$ = hot('a', {
        a: updateCustomerForDrawingsOfEstimateSuccess({ estimateId: 'test-estimateId', drawingsUpdatedCount: 0 }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.updateCustomerForDrawingsOfEstimateSuccess$).toBeObservable(hot('-'));
    });

    it('should not refresh drawings if no estimate is selected', () => {
      estimatesFacade.selectedEstimate$ = of(null);
      actions$ = hot('a', {
        a: updateCustomerForDrawingsOfEstimateSuccess({ estimateId: 'test-estimateId', drawingsUpdatedCount: 1 }),
      });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.updateCustomerForDrawingsOfEstimateSuccess$).toBeObservable(hot('-'));
    });

    it('should not refresh drawings if selected estimate is different', () => {
      estimatesFacade.selectedEstimate$ = of({ id: 'NOT-test-estimateId' } as Estimate);
      actions$ = hot('a', {
        a: updateCustomerForDrawingsOfEstimateSuccess({ estimateId: 'test-estimateId', drawingsUpdatedCount: 1 }),
      });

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

  describe('editEstimateToastMessage$', () => {
    it('should display a toast message when editEstimateSuccess action is dispatched', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const toastService = TestBed.inject(MepToastService);
      const subject = TestBed.inject(OrchestrationEffects);
      const action = EstimateActions.editEstimateSuccess({
        estimate: {
          id: 'estimate-id-1',
          name: 'name',
          projectId: 'project-id-1',
          projectName: 'Not Invited to Project',
          hasAccessToProject: false,
        } as Estimate,
      });
      actions$ = hot('-a', { a: action });
  
      spyOn(translocoService, 'translate').and.returnValue('Estimate edited successfully');
      spyOn(toastService, 'success');
  
      subject.editEstimateToastMessage$.subscribe(() => {
        expect(translocoService.translate).toHaveBeenCalledWith('mepEstimates.estimates.editEstimateStatus');
        expect(toastService.success).toHaveBeenCalledWith('Estimate edited successfully');
      });
    });
  })

});
