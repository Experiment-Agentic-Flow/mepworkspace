import { signal } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { EstimateGridComponent } from '@hcworkspace/shared/estimating/estimates/feature';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MEPDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPColumnOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CopyJobComponent } from '../../components/copy-job/copy-job.component';
import { ManageJobComponent } from '../../components/manage-job/manage-job.component';
import { JobsPageConfig } from './configuration/jobs-page-config';
import { JobsComponent } from './jobs.component';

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
  let projectsApi: ProjectsApi;
  let mepDialogService: MepDialogService;

  let authenticateApiStub = {
    userId$: of('user-id-1'),
  };

  beforeEach(async () => {
    jobsPageConfig = MockService(JobsPageConfig, {
      gridOptions: gridOptions as MEPGridOptions,
      showAllJobs: true,
      refreshEstimatesInfo: false,
      storageKey: 'all-jobs-test',
      configurePage: (hasProjectsFeatureOnLC: boolean, projectId: string, estimates: EstimateInfo[]) => [],
      resetSelectedData() {},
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
      selectedEstimateProjectId$: of(),
      loaded: signal<boolean>(false),
      loadAllEstimatesInfo: jest.fn() as any,
    });

    authenticateApiStub = {
      userId$: of('user-id-1'),
    };

    projectsApi = MockService(ProjectsApi, {
      deletedProjectsIds$: of([]),
    });

    mepDialogService = MockService(MepDialogService, {
      customDialog: () => ({
        afterClosed$: EMPTY,
      }),
    });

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
            { provide: AuthenticateApi, useFactory: () => authenticateApiStub },
            { provide: ProjectsApi, useFactory: () => projectsApi },
            { provide: MepDialogService, useValue: mepDialogService },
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

    [
      { showAllJobsStatus: true, expectedHideEditEstimateButton: true },
      { showAllJobsStatus: false, expectedHideEditEstimateButton: false },
    ].forEach((testCase) => {
      it('should set the hideEditEstimateButton correctly based on showAllJobs', () => {
        jobsPageConfig.showAllJobs = testCase.showAllJobsStatus;

        createComponent();

        expect(component.hideEditEstimateButton).toEqual(testCase.expectedHideEditEstimateButton);
      });
    });
  });

  describe('ngOnInit', () => {
    it('should set isCreateJobPopUpVisible to true if the selectedEstimate and isEditJobClicked are set', () => {
      createComponent();
      component.isCreateJobPopUpVisible = false;
      component.isOnEditJob$.next(true);
      const estimate = <Estimate>{ name: 'test-estimate', id: 'id-test' };
      fixture.detectChanges();

      expect(component.isCreateJobPopUpVisible).toBeTrue();
      expect(component.selectedEstimate).toEqual(estimate);
    });

    it('should set isOnManageEstimate to true if isEditJobClicked is true', () => {
      createComponent();
      component.isOnManageEstimate = false;
      component.isOnEditJob$.next(true);

      expect(component.isOnManageEstimate).toBeTrue();
    });

    it('isOnManageEstimate should remain as false if selectedEstimates$ is undefined', () => {
      createComponent();
      component.isOnEditJob$.next(false);
      estimatesApi.selectedEstimate$ = of(undefined);

      expect(component.isOnManageEstimate).toBeFalse();
    });

    it('should call "resetSelectedData" if "LC_AllJobsPage" is enabled', () => {
      stateService.featureFlagData$ = of({ LC_AllJobsPage: true } as FeatureToggleData);
      const resetSpy = jest.spyOn(jobsPageConfig, 'resetSelectedData');

      createComponent();

      expect(resetSpy).toHaveBeenCalledTimes(1);
    });

    it('should not call "resetSelectedData" if "LC_AllJobsPage" is disabled', () => {
      stateService.featureFlagData$ = of({ LC_AllJobsPage: false } as FeatureToggleData);
      const resetSpy = jest.spyOn(jobsPageConfig, 'resetSelectedData');

      createComponent();

      expect(resetSpy).toHaveBeenCalledTimes(0);
    });
  });

  describe('onCreateEstimate', () => {
    it('should set isCreateJobPopUpVisible to true', () => {
      createComponent();
      component.isCreateJobPopUpVisible = false;

      component.onCreateEstimate();

      expect(component.isCreateJobPopUpVisible).toEqual(true);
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
    it('it should trigger a selectEstimate action', () => {
      createComponent();
      const expectedEstimate = {
        id: '123587',
      } as Estimate;
      component.onRowDblClick(expectedEstimate);

      expect(stateService.selectEstimate).toHaveBeenCalledExactlyOnceWith(expectedEstimate.id);
    });
  });

  describe('showTitle', () => {
    it('should have title if the showAllJobs is true', () => {
      createComponent();
      component.showAllJobs = true;
      fixture.detectChanges();

      const title = fixture.debugElement.query(By.css('#jobsTitle'));
      expect(title).toBeTruthy();
    });

    it('should have title if the showAllJobs is false', () => {
      createComponent();
      component.showAllJobs = false;
      fixture.detectChanges();

      const title = fixture.debugElement.query(By.css('#jobsTitle'));
      expect(title).toBeFalsy();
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
  });

  describe('canDeactivate', () => {
    it('should check if component can be deactivated', () => {
      createComponent();
      component.isOnManageEstimate = true;

      expect(component.canDeactivate()).toBeFalse();
    });

    it('should check if component cannot be deactivated', () => {
      createComponent();
      component.isOnManageEstimate = false;

      expect(component.canDeactivate()).toBeTrue();
    });

    [
      {
        deletedProjectsIds: ['id1', 'id2'],
        selectedJobProjectId: 'id3',
        isOnManageEstimate: false,
      },
      {
        deletedProjectsIds: ['id1', 'id2'],
        selectedJobProjectId: 'id3',
        isOnManageEstimate: true,
      },
    ].forEach(({ deletedProjectsIds, selectedJobProjectId, isOnManageEstimate }) => {
      it('should let component be deactivated when the selected job project is not deleted in Connect and the user is not editing the job ', () => {
        projectsApi.deletedProjectsIds$ = of(deletedProjectsIds);
        estimatesApi.selectedEstimateProjectId$ = of(selectedJobProjectId);
        createComponent();
        component.isOnManageEstimate = isOnManageEstimate;

        const expectedValue = !deletedProjectsIds.includes(selectedJobProjectId) && !isOnManageEstimate;

        expect(component.canDeactivate()).toEqual(expectedValue);
      });
    });

    it('should let component be deactivated when the selected job project is deleted in Connect and the user is not editing the job and the user confirms in dialog ', fakeAsync((
      done
    ) => {
      jest.spyOn(mepDialogService, 'customDialog').mockReturnValue({ afterClosed$: of(true) });
      projectsApi.deletedProjectsIds$ = of(['id1', 'id2']);
      estimatesApi.selectedEstimateProjectId$ = of('id1');
      createComponent();
      component.isOnManageEstimate = false;

      const result$ = component.canDeactivate() as Observable<boolean>;
      flush();

      result$.subscribe((result) => {
        expect(result).toBe(true);
        done();
      });
      expect(mepDialogService.customDialog).toHaveBeenCalledWith({
        isCloseDisabled: false,
        dialogHeight: 'auto',
        dialogMinHeight: '120px',
        title: 'mepEstimates.projectUnavailable.title',
        message: 'mepEstimates.projectUnavailable.message',
        primaryButtonText: 'mepEstimates.projectUnavailable.okButtonMessage',
        dialogWidth: '475px',
        useInnerHTML: true,
      } as MEPDialogOptions);
    }));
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
    it('should show the grid if allEstimates are loaded', () => {
      jest.spyOn(estimatesApi, 'loaded').mockReturnValue(true);
      createComponent();

      const grid = fixture.debugElement.query(By.css('#mepEstimateGrid'));
      expect(grid).toBeTruthy();
    });

    it('should NOT show the grid if allEstimates are NOT loaded', () => {
      jest.spyOn(estimatesApi, 'loaded').mockReturnValue(false);
      createComponent();

      const grid = fixture.debugElement.query(By.css('#mepEstimateGrid'));
      expect(grid).toBeFalsy();
    });
  });
});
