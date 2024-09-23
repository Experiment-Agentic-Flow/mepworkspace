import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { EstimateGridComponent } from '@hcworkspace/shared/estimating/estimates/feature';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { MEPColumnOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { using } from 'jasmine-test-cases';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CopyJobComponent } from '../../components/copy-job/copy-job.component';
import { ManageJobComponent } from '../../components/manage-job/manage-job.component';
import { ProjectJobsPageConfig } from './configuration/project-jobs-page-config';
import { JobsComponent } from './jobs.component';
import { JobsPageConfig } from './configuration/jobs-page-config';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { By } from '@angular/platform-browser';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { es } from 'date-fns/locale';

describe('JobsComponent', () => {
  let component: JobsComponent;
  let fixture: ComponentFixture<JobsComponent>;
  let jobsPageConfig: JobsPageConfig;
  let stateService: StateService;
  let estimatesApi: EstimatesApi;

  beforeEach(async () => {
    const estimate = <Estimate>{ name: 'test-estimate', id: 'id-test' };
    jobsPageConfig = MockService(
      JobsPageConfig,
      JSON.stringify({
        options: {
          columns: [{ name: 'name' } as MEPColumnOptions, { name: 'createdDate' } as MEPColumnOptions],
          toolbarOptions: {},
        } as MEPGridOptions,
        showAllJobs: true,
      })
    );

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
      clearSelectedEstimate: jasmine.createSpy('clearSelectedEstimate') as any,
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
      ],
      providers: [{ provide: StateService, useValue: stateService }],
    })
      .overrideComponent(JobsComponent, {
        set: {
          providers: [
            {
              provide: JobsPageConfig,
              useValue: jobsPageConfig,
            },
            { provide: EstimatesApi, useValue: estimatesApi },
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
    it('should set the gridOptions and showAllJobs from JobsPageConfig', () => {
      createComponent();

      expect(component.gridOptions).toEqual(jobsPageConfig.gridOptions);
      expect(component.showAllJobs).toEqual(jobsPageConfig.showAllJobs);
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

      createComponent();

      expect(component.allEstimates).toEqual([{ projectId: 'projectId' } as EstimateInfo]);
    });

    it('should filter jobs if the hasProjectsFeatureOnLC is true and the projectId is NO_PROJECT', () => {
      stateService.featureFlagData$ = of({} as FeatureToggleData);
      stateService.hasProjectsFeatureOnLC$ = of(true);
      stateService.selectedProjectId$ = of(NO_PROJECT);
      stateService.allEstimates$ = of([
        { projectId: 'projectId' } as EstimateInfo,
        { projectId: 'otherProjectId' } as EstimateInfo,
        { projectId: null } as EstimateInfo,
      ]);

      createComponent();

      expect(component.allEstimates).toEqual([{ projectId: null } as EstimateInfo]);
    });

    it('should not filter jobs if the hasProjectsFeatureOnLC is false', () => {
      stateService.featureFlagData$ = of({} as FeatureToggleData);
      stateService.hasProjectsFeatureOnLC$ = of(false);
      stateService.selectedProjectId$ = of('projectId');

      const estimates = [
        { projectId: 'projectId' } as EstimateInfo,
        { projectId: 'otherProjectId' } as EstimateInfo,
        { projectId: null } as EstimateInfo,
      ];
      stateService.allEstimates$ = of(estimates);

      createComponent();

      expect(component.allEstimates).toEqual(estimates);
    });

    using
      .cases([true, false])
      .it('should set hideCopyEstimateButton different to LC_DebugTools from the stateService', (LC_DebugTools) => {
        stateService.hasProjectsFeatureOnLC$ = of(false);
        stateService.selectedProjectId$ = of('');
        stateService.allEstimates$ = of([]);
        stateService.featureFlagData$ = of({ LC_DebugTools } as FeatureToggleData);

        createComponent();

        expect(component.hideCopyEstimateButton).toEqual(!LC_DebugTools);
      });
  });

  describe('ngOnInit', () => {
    it('should set isCreateJobPopUpVisible to true if the selectedEstimate and isEditJobClicked are set', () => {
      createComponent();
      component.isCreateJobPopUpVisible = false;
      component.isEditJobOn$.next(true);
      const estimate = <Estimate>{ name: 'test-estimate', id: 'id-test' };
      fixture.detectChanges();

      expect(component.isCreateJobPopUpVisible).toBeTrue();
      expect(component.selectedEstimate).toEqual(estimate);
    });
  })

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

  describe("onEditJobOn$", () => {
    it("should set isOnManageEstimate to true if isEditJobClicked is true", () => {
      createComponent();
      component.isOnManageEstimate = false;
      component.isEditJobOn$.next(true);

      expect(component.isOnManageEstimate).toBeTrue();
    });

    it("should set isOnManageEstimate to false if isEditJobClicked is false", () => {
      createComponent();
      component.isOnManageEstimate = true;
      component.isEditJobOn$.next(false);

      expect(component.isOnManageEstimate).toBeFalse();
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
  })
});
