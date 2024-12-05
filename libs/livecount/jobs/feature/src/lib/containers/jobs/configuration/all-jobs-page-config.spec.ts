import { TestBed } from '@angular/core/testing';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { EstimateGridColumnDefinition } from '@hcworkspace/shared/estimating/estimates/feature';
import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { AllJobsPageConfig } from './all-jobs-page-config';

describe('AllJobsPageConfig', () => {
  let allJobsPageConfig: AllJobsPageConfig;
  let estimateApi: EstimatesApi;
  let projectsApi: ProjectsApi;

  beforeEach(() => {
    estimateApi = MockService(EstimatesApi, {
      clearSelectedEstimate() {},
    });
    projectsApi = MockService(ProjectsApi, {
      resetSelectedProject() {},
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
        AllJobsPageConfig,
        EstimateGridColumnDefinition,
        { provide: EstimatesApi, useValue: estimateApi },
        { provide: ProjectsApi, useValue: projectsApi },
      ],
    });
    allJobsPageConfig = TestBed.inject(AllJobsPageConfig);
  });

  it('should be created', () => {
    expect(allJobsPageConfig).toBeTruthy();
  });

  it('should have showAllJobs on true', () => {
    expect(allJobsPageConfig.showAllJobs).toBeTrue();
  });

  it('should provide the right columns to All Jobs grid', () => {
    const dataFields = ['name', 'projectName', 'estimatorName', 'createdDate'];
    const config = TestBed.inject(AllJobsPageConfig);

    expect(config.gridOptions.columns.length).toEqual(dataFields.length);

    dataFields.forEach((dataField, index) => {
      expect(config.gridOptions.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should provide the default toolbar options for Jobs grid', () => {
    const config = TestBed.inject(AllJobsPageConfig);

    expect(config.gridOptions.toolbarOptions.items.length).toEqual(0);
    expect(config.gridOptions.toolbarOptions.visible).toBeFalsy();
  });

  it('should set allowReordering, allowResizing, allowSorting on columns for All Jobs grid', () => {
    const dataFields = ['name', 'projectName', 'estimatorName', 'createdDate'];
    const config = TestBed.inject(AllJobsPageConfig);

    expect(config.gridOptions.columns.length).toEqual(dataFields.length);

    dataFields.forEach((dataField, index) => {
      expect(config.gridOptions.columns[index].allowReordering).toEqual(true);
      expect(config.gridOptions.columns[index].allowResizing).toEqual(true);
      expect(config.gridOptions.columns[index].allowSorting).toEqual(true);
    });
  });

  it('should set the sortOrder of createdDate column to desc', () => {
    const createdDateColumn = allJobsPageConfig.gridOptions.columns.find(
      (column) => column.dataField === 'createdDate'
    );
    expect(createdDateColumn.sortOrder).toEqual('desc');
  });

  it('should return the same estimates array passed as argument when you call configurePage method', () => {
    const estimates = [{ id: '1' }, { id: '2' }] as EstimateInfo[];
    const result = allJobsPageConfig.configurePage(false, 'project1', estimates);

    expect(result).toBe(estimates);
  });

  it('should have storageKey to all-jobs-user-state', () => {
    expect(allJobsPageConfig.storageKey).toEqual('all-jobs-user-state');
  });

  describe('resetSelectedData', () => {
    it('should call "resetSelectedProject" from projectsApi', () => {
      const resetSelectedProjectSpy = jest.spyOn(projectsApi, 'resetSelectedProject');

      allJobsPageConfig.resetSelectedData();

      expect(resetSelectedProjectSpy).toHaveBeenCalled();
    });

    it('should call "clearSelectedEstimate" from estimateApi', () => {
      const clearSelectedEstimateSpy = jest.spyOn(estimateApi, 'clearSelectedEstimate');

      allJobsPageConfig.resetSelectedData();

      expect(clearSelectedEstimateSpy).toHaveBeenCalled();
    });
  });
});
