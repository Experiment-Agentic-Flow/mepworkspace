import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { EstimateGridComponent } from '@hcworkspace/shared/estimating/estimates/feature';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { MEPColumnOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { using } from 'jasmine-test-cases';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CopyJobComponent } from '../../components/copy-job/copy-job.component';
import { ManageJobComponent } from '../../components/manage-job/manage-job.component';
import { JobsComponent } from './jobs.component';
import { JobsPageConfig } from './configuration/jobs-page-config';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { By } from '@angular/platform-browser';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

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

  let authenticateApiStub = {
    userId$: of('user-id-1'),
  };

  beforeEach(async () => {
    jobsPageConfig = MockService(JobsPageConfig, {
      gridOptions: gridOptions as MEPGridOptions,
      showAllJobs: true,
      storageKey: 'all-jobs-test',
      configurePage: (hasProjectsFeatureOnLC: boolean, projectId: string, estimates: EstimateInfo[]) => []
    });

    const estimate = <Estimate>{ name: 'test-estimate', id: 'id-test' };
    stateService = MockService(StateService, {
      allEstimates$: EMPTY,
      selectedProjectId$: EMPTY,
      hasProjectsFeatureOnLC$: EMPTY,
      featureFlagData$: EMPTY,
      loadAllEstimates: () => { },
      selectEstimate: () => { },
    });
    spyOnAllFunctions(stateService);

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimate$: of(estimate),
      clearSelectedEstimate: jasmine.createSpy('clearSelectedEstimate') as any,
    });

    authenticateApiStub = {
      userId$: of('user-id-1'),
    };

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
      providers: [{ provide: StateService, useValue: stateService }, { provide: AuthenticateApi, useFactory: () => authenticateApiStub }],
      schemas: [NO_ERRORS_SCHEMA],
    })
      .overrideComponent(JobsComponent, {
        set: {
          providers: [
            {
              provide: JobsPageConfig,
              useValue: jobsPageConfig,
            },
            { provide: EstimatesApi, useValue: estimatesApi },
            { provide: AuthenticateApi, useFactory: () => authenticateApiStub }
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
      const configurePageSpy = spyOn(jobsPageConfig, 'configurePage').and.returnValue([{ projectId: 'projectId' } as EstimateInfo]);
      createComponent();
      expect(configurePageSpy).toHaveBeenCalledWith(true, 'projectId', [{ projectId: 'projectId' } as EstimateInfo,
      { projectId: 'otherProjectId' } as EstimateInfo,
      { projectId: null } as EstimateInfo,]);
      expect(component.allEstimates).toEqual([{ projectId: 'projectId' } as EstimateInfo]);
    });

    using
      .cases([true, false])
      .it('should set hideCopyEstimateButton different to LC_DebugTools from the stateService', (LC_DebugTools) => {
        stateService.hasProjectsFeatureOnLC$ = of(false);
        stateService.selectedProjectId$ = of('');
        stateService.allEstimates$ = of([{ projectId: 'projectId' } as EstimateInfo]);
        stateService.featureFlagData$ = of({ LC_DebugTools } as FeatureToggleData);
        spyOn(jobsPageConfig, 'configurePage').and.returnValue([{ projectId: 'projectId' } as EstimateInfo]);
        createComponent();

        expect(component.hideCopyEstimateButton).toEqual(!LC_DebugTools);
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

      expect(stateService.selectEstimate).toHaveBeenCalledOnceWith(expectedEstimate.id);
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

      expect(stateService.selectEstimate).toHaveBeenCalledOnceWith(expectedEstimate.id);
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
  });
  it('should provide a storage key for saving grid state that is unique to the user per grid', () => {

    const userId = 'user-id-1';
    authenticateApiStub.userId$ = of(userId);
    jobsPageConfig.showAllJobs = false;
    jobsPageConfig.storageKey = 'all-jobs-test';
    createComponent();
    expect(component.gridOptions.stateStoring.storageKey).toEqual(`${jobsPageConfig.storageKey}-${userId}`);
  });
});
