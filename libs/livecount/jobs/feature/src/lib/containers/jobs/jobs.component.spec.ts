import { signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { LivecountJobsFacade } from '@hcworkspace/livecount/jobs/data-access';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { EstimateGridComponent, EstimateLastOpenedService } from '@hcworkspace/shared/estimating/estimates/feature';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MEPColumnOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CopyJobComponent } from '../../components/copy-job/copy-job.component';
import { ManageJobComponent } from '../../components/manage-job/manage-job.component';
import { JobsPageConfig } from './configuration/jobs-page-config';
import { JobsComponent } from './jobs.component';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';

describe('JobsComponent', () => {
  let component: JobsComponent;
  let fixture: ComponentFixture<JobsComponent>;
  let jobsPageConfig: JobsPageConfig;
  let stateService: StateService;
  let gridOptions = {
    columns: [{ name: 'name' } as MEPColumnOptions, { name: 'createdDate' } as MEPColumnOptions],
    toolbarOptions: {},
    scrolling: {
      showScrollbar: undefined,
    },
    paging: {
      pageSize: undefined,
    },
    sorting: {
      mode: undefined,
    },
    stateStoring: {},
  };
  let estimatesApi: EstimatesApi;
  let livecountJobsFacade: LivecountJobsFacade;
  let projectsApi: ProjectsApi;

  let authenticateApiStub = {
    userId$: of('user-id-1'),
  };
  let estimateLastOpenedService: EstimateLastOpenedService;

  beforeEach(async () => {
    jobsPageConfig = MockService(JobsPageConfig, {
      gridOptions: gridOptions as MEPGridOptions,
      showAllJobs: true,
      refreshEstimatesInfo: false,
      storageKey: 'all-jobs-test',
      configurePage: (hasProjectsFeatureOnLC: boolean, projectId: string, estimates: EstimateInfo[]) => [],
    });

    const estimate = <Estimate>{ name: 'test-estimate', id: 'id-test' };
    stateService = MockService(StateService, {
      allEstimates$: EMPTY,
      selectedProjectId$: EMPTY,
      hasProjectsFeatureOnLC$: EMPTY,
      featureFlagData$: EMPTY,
      loadAllEstimates: () => {},
      selectEstimate: () => {},
    });
    spyOnAllFunctions(stateService);

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimate$: of(estimate),
      clearSelectedEstimate: jest.fn() as any,
      loaded: signal<boolean>(false),
      loadAllEstimatesInfo: jest.fn() as any,
    });

    authenticateApiStub = {
      userId$: of('user-id-1'),
    };

    livecountJobsFacade = MockService(LivecountJobsFacade, {
      isOnEditJob$: EMPTY,
      isOnEditJob: signal(false),
    });
    spyOnAllFunctions(livecountJobsFacade);

    projectsApi = MockService(ProjectsApi, {
      resetSelectedProject: jest.fn() as any,
    });
    spyOnAllFunctions(projectsApi);

    estimateLastOpenedService = MockService(EstimateLastOpenedService);
    spyOnAllFunctions(estimateLastOpenedService);
    (estimateLastOpenedService.enrichEstimatesWithLastOpenedDates as jest.Mock).mockImplementation(
      (estimates) => estimates
    );

    await TestBed.configureTestingModule({
      imports: [
        RouterModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        JobsComponent,
        MockComponent(EstimateGridComponent),
        MockComponent(ManageJobComponent),
        MockComponent(CopyJobComponent),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: StateService, useValue: stateService },
        { provide: AuthenticateApi, useFactory: () => authenticateApiStub },
        { provide: EstimateLastOpenedService, useFactory: () => estimateLastOpenedService },
        provideZoneChangeDetection()
      ],
    })
      .overrideComponent(JobsComponent, {
        set: {
          providers: [
            {
              provide: JobsPageConfig,
              useValue: jobsPageConfig,
            },
            { provide: EstimatesApi, useValue: estimatesApi },
            { provide: LivecountJobsFacade, useValue: livecountJobsFacade },
            { provide: ProjectsApi, useValue: projectsApi },
            { provide: AuthenticateApi, useFactory: () => authenticateApiStub },
          ],
        },
      })
      .compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(JobsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('constructor', () => {
    it('should set the gridOptions and showAllJobs from JobsPageConfig and set rowRenderingMode on virtual', () => {
      createComponent();

      expect(component.gridOptions).toEqual(jobsPageConfig.gridOptions);
      expect(component.showAllJobs).toEqual(jobsPageConfig.showAllJobs);
      expect(component.gridOptions.scrolling.rowRenderingMode).toEqual('virtual');
      expect(component.gridOptions.scrolling.mode).toEqual('virtual');
      expect(component.gridOptions.sorting.mode).toEqual('multiple');
    });

    it('should reload all estimate info if jobs page is configured to refresh', () => {
      jobsPageConfig.refreshEstimatesInfo = true;

      createComponent();

      expect(estimatesApi.loadAllEstimatesInfo).toHaveBeenCalledWith(null);
    });

    it('should NOT reload all estimate info if jobs page is configured NOT to refresh', () => {
      jobsPageConfig.refreshEstimatesInfo = false;

      createComponent();

      expect(estimatesApi.loadAllEstimatesInfo).not.toHaveBeenCalled();
    });

    it('should set the projectId to the selectedProjectId from the stateService', () => {
      stateService.selectedProjectId$ = of('selectedProjectId');
      stateService.allEstimates$ = of([]);
      stateService.hasProjectsFeatureOnLC$ = of(false);
      stateService.featureFlagData$ = of({} as FeatureToggleData);

      createComponent();

      expect(component.projectId).toEqual('selectedProjectId');
    });

    it('should filter jobs by projectId if the hasProjectsFeatureOnLC is true', () => {
      stateService.featureFlagData$ = of({} as FeatureToggleData);
      stateService.hasProjectsFeatureOnLC$ = of(true);
      stateService.selectedProjectId$ = of('projectId');
      stateService.allEstimates$ = of([
        { projectId: 'projectId' } as EstimateInfo,
        { projectId: 'otherProjectId' } as EstimateInfo,
        { projectId: null } as EstimateInfo,
      ]);
      jobsPageConfig.showAllJobs = false;
      const configurePageSpy = jest
        .spyOn(jobsPageConfig, 'configurePage')
        .mockReturnValue([{ projectId: 'projectId' } as EstimateInfo]);
      createComponent();
      expect(configurePageSpy).toHaveBeenCalledWith(true, 'projectId', [
        { projectId: 'projectId' } as EstimateInfo,
        { projectId: 'otherProjectId' } as EstimateInfo,
        { projectId: null } as EstimateInfo,
      ]);
      expect(component.allEstimates).toEqual([{ projectId: 'projectId' } as EstimateInfo]);
      expect(projectsApi.resetSelectedProject).not.toHaveBeenCalled();
    });

    it('should reset selected project if the hasProjectsFeatureOnLC is false', () => {
      stateService.featureFlagData$ = of({} as FeatureToggleData);
      stateService.hasProjectsFeatureOnLC$ = of(false);
      stateService.selectedProjectId$ = of('projectId');
      stateService.allEstimates$ = of([
        { projectId: 'projectId' } as EstimateInfo,
      ]);
      jobsPageConfig.showAllJobs = false;
      const configurePageSpy = jest
        .spyOn(jobsPageConfig, 'configurePage')
        .mockReturnValue([{ projectId: 'projectId' } as EstimateInfo]);
      createComponent();
      expect(configurePageSpy).toHaveBeenCalledWith(false, 'projectId', [
        { projectId: 'projectId' } as EstimateInfo,
      ]);
      expect(projectsApi.resetSelectedProject).toHaveBeenCalled();
    });

    [true, false].forEach((LC_DebugTools) => {
      it('should set hideCopyEstimateButton different to LC_DebugTools from the stateService', () => {
        stateService.hasProjectsFeatureOnLC$ = of(false);
        stateService.selectedProjectId$ = of('');
        stateService.allEstimates$ = of([{ projectId: 'projectId' } as EstimateInfo]);
        stateService.featureFlagData$ = of({ LC_DebugTools } as FeatureToggleData);
        jest.spyOn(jobsPageConfig, 'configurePage').mockReturnValue([{ projectId: 'projectId' } as EstimateInfo]);
        createComponent();

        expect(component.hideCopyEstimateButton).toEqual(!LC_DebugTools);
      });
    });
  });

  describe('ngOnInit', () => {
    it('should show the edit job popup if the selectedEstimate is defined and edit button was clicked', () => {
      const estimate = <Estimate>{ name: 'test-estimate', id: 'id-test' };
      estimatesApi.selectedEstimate$ = of(estimate);
      livecountJobsFacade.isOnEditJob$ = of(true);

      createComponent();
      fixture.detectChanges();

      expect(component.isCreateJobPopUpVisible).toBeTrue();
      expect(component.selectedEstimate).toEqual(estimate);
    });

    it('should not show the edit job popup if the selectedEstimate is undefined', () => {
      estimatesApi.selectedEstimate$ = of(undefined);
      livecountJobsFacade.isOnEditJob$ = of(true);

      createComponent();
      fixture.detectChanges();

      expect(component.isCreateJobPopUpVisible).toBeFalse();
      expect(component.selectedEstimate).toEqual(undefined);
    });

    it('should not show the edit job popup if the edit button was not clicked', () => {
      estimatesApi.selectedEstimate$ = of({ name: 'test-estimate', id: 'id-test' } as Estimate);
      livecountJobsFacade.isOnEditJob$ = of(false);

      createComponent();
      fixture.detectChanges();

      expect(component.isCreateJobPopUpVisible).toBeFalse();
      expect(component.selectedEstimate).toEqual(undefined);
    });
  });

  describe('onCreateEstimate', () => {
    it('should set isCreateJobPopUpVisible to true', () => {
      createComponent();
      component.isCreateJobPopUpVisible = false;

      component.onCreateEstimate();

      expect(component.isCreateJobPopUpVisible).toEqual(true);
    });

    it('should set isOnEditJob to false', () => {
      createComponent().onCreateEstimate();

      expect(livecountJobsFacade.setIsOnEditJob).toHaveBeenCalledWith(false);
    });
  });

  describe('onCloseCreateJobPopup', () => {
    it('should set isCreateJobPopUpVisible to false', () => {
      createComponent();
      component.isCreateJobPopUpVisible = true;

      component.onCloseCreateJobPopup();

      expect(component.isCreateJobPopUpVisible).toEqual(false);
      expect(estimatesApi.clearSelectedEstimate).toHaveBeenCalled();
    });

    it('should set isOnEditJob to false', () => {
      createComponent().onCloseCreateJobPopup();

      expect(livecountJobsFacade.setIsOnEditJob).toHaveBeenCalledWith(false);
    });
  });

  describe('onCopyEstimate', () => {
    it('should set isCopyJobPopUpVisible to true and the selectedEstimate to the estimate that was selected to copy', () => {
      createComponent();
      component.isCopyJobPopUpVisible = false;
      component.selectedEstimate = null;

      const estimate = { id: '1234' } as Estimate;
      component.onCopyEstimate(estimate);

      expect(component.isCopyJobPopUpVisible).toEqual(true);
      expect(component.selectedEstimate).toEqual(estimate);
    });
  });

  describe('onCloseCopyJobPopup', () => {
    it('should set isCopyJobPopUpVisible to false and reload all the estimates if the copyJobResult is not null', () => {
      createComponent();
      component.isCopyJobPopUpVisible = true;

      component.onCloseCopyJobPopup({ id: '1234' });

      expect(component.isCopyJobPopUpVisible).toBe(false);
      expect(stateService.loadAllEstimates).toHaveBeenCalled();
    });

    it('should set isCopyJobPopUpVisible to false but not reload all the estimates if the copyJobResult is null', () => {
      createComponent();
      component.isCopyJobPopUpVisible = true;

      component.onCloseCopyJobPopup(null);

      expect(component.isCopyJobPopUpVisible).toBe(false);
      expect(stateService.loadAllEstimates).not.toHaveBeenCalled();
    });
  });

  describe('onRowDblClick', () => {
    it('it should trigger a selectEstimate action and update last opened date when the user opens an estimate', () => {
      createComponent();
      const expectedEstimate = {
        id: '123587',
      } as Estimate;
      component.onRowDblClick(expectedEstimate);

      expect(stateService.selectEstimate).toHaveBeenCalledExactlyOnceWith(expectedEstimate.id);
      expect(estimateLastOpenedService.updateEstimateLastOpened).toHaveBeenCalledWith(expectedEstimate.id);
      expect(estimateLastOpenedService.updateEstimateLastOpened).toHaveBeenCalledTimes(1);
    });
  });

  describe('breadcrumb visibility', () => {
    it('should have all-jobs-page classes when showAllJobs is true', () => {
      createComponent();
      component.showAllJobs = true;
      fixture.detectChanges();

      const container = fixture.debugElement.query(By.css('#jobsContainer'));
      expect(container.nativeElement.classList.contains('all-jobs-page')).toBe(true);
    });

    it('should not have all-jobs-page class when showAllJobs is false', () => {
      createComponent();
      component.showAllJobs = false;
      fixture.detectChanges();

      const container = fixture.debugElement.query(By.css('#jobsContainer'));
      expect(container.nativeElement.classList.contains('all-jobs-page')).toBe(false);
    });
  });

  describe('onEditEstimate', () => {
    it('should trigger a selectEstimate action', () => {
      createComponent();
      const expectedEstimate = {
        id: '123587',
      } as Estimate;
      component.onEditEstimate(expectedEstimate);

      expect(stateService.selectEstimate).toHaveBeenCalledExactlyOnceWith(expectedEstimate.id);
    });

    it('should set isOnEditJob to true', () => {
      createComponent().onEditEstimate({
        id: '123587',
      } as Estimate);

      expect(livecountJobsFacade.setIsOnEditJob).toHaveBeenCalledWith(true);
    });
  });

  describe('canDeactivate', () => {
    it('should check if component can be deactivated', () => {
      jest.spyOn(livecountJobsFacade, 'isOnEditJob').mockReturnValue(true);
      createComponent();

      expect(component.canDeactivate()).toBeFalse();
    });

    it('should check if component cannot be deactivated', () => {
      jest.spyOn(livecountJobsFacade, 'isOnEditJob').mockReturnValue(false);
      createComponent();

      expect(component.canDeactivate()).toBeTrue();
    });
  });

  it('should provide a storage key for saving grid state that is unique to the user per grid', () => {
    const userId = 'user-id-1';
    authenticateApiStub.userId$ = of(userId);
    jobsPageConfig.showAllJobs = false;
    jobsPageConfig.storageKey = 'all-jobs-test';
    createComponent();
    expect(component.gridOptions.stateStoring.storageKey).toEqual(`${jobsPageConfig.storageKey}-${userId}`);
  });

  describe('loaded', () => {
    it('should show the grid if allEstimates are loaded and update last opened date when the user opens an estimate', () => {
      jest.spyOn(estimatesApi, 'loaded').mockReturnValue(true);
      stateService.featureFlagData$ = of({} as FeatureToggleData);
      stateService.hasProjectsFeatureOnLC$ = of(false);
      stateService.selectedProjectId$ = of('projectId');
      stateService.allEstimates$ = of([
        { projectId: 'projectId' } as EstimateInfo,
      ]);
      jobsPageConfig.showAllJobs = false;
      createComponent();

      const grid = fixture.debugElement.query(By.css('#mepEstimateGrid'));
      expect(grid).toBeTruthy();
      expect(estimateLastOpenedService.enrichEstimatesWithLastOpenedDates).toHaveBeenCalled();
    });

    it('should NOT show the grid if allEstimates are NOT loaded', () => {
      jest.spyOn(estimatesApi, 'loaded').mockReturnValue(false);
      stateService.allEstimates$ = of([{ projectId: 'projectId' } as EstimateInfo]);
      createComponent();

      const grid = fixture.debugElement.query(By.css('#mepEstimateGrid'));
      expect(grid).toBeFalsy();
      expect(estimateLastOpenedService.enrichEstimatesWithLastOpenedDates).not.toHaveBeenCalled();
    });
  });
});
