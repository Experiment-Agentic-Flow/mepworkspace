import { TestBed } from '@angular/core/testing';
import { EstimateGridColumnDefinition } from '@hcworkspace/shared/estimating/estimates/feature';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { EstimationStatusTypes, ProjectJobsPageConfig } from './project-jobs-page-config';
import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { of } from 'rxjs';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { JobsPageStatusColumnDefinition } from './jobs-page-status-column-definition';

describe('JobsGridConfig', () => {
  let jobsPageConfig: ProjectJobsPageConfig;

  beforeEach(() => {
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
      providers: [ProjectJobsPageConfig, EstimateGridColumnDefinition, JobsPageStatusColumnDefinition],
    });
    jobsPageConfig = TestBed.inject(ProjectJobsPageConfig);
  });

  it('should be created', () => {
    expect(jobsPageConfig).toBeTruthy();
  });

  it('should have showAllJobs on false', () => {
    expect(jobsPageConfig.showAllJobs).toBeFalse();
  });

  it('should provide the right columns to Jobs grid', () => {
    const dataFields = ['name', 'status', 'createdDate'];
    const config = TestBed.inject(ProjectJobsPageConfig);

    expect(config.gridOptions.columns.length).toEqual(dataFields.length);

    dataFields.forEach((dataField, index) => {
      expect(config.gridOptions.columns[index].dataField).toEqual(dataField);
    });

    expect(config.gridOptions.columns[0].width).toEqual('40%');
  });

  it('should provide the default toolbar options for Jobs grid', () => {
    const config = TestBed.inject(ProjectJobsPageConfig);

    expect(config.gridOptions.toolbarOptions.items.length).toEqual(0);
    expect(config.gridOptions.toolbarOptions.visible).toBeFalsy();
  });

  it('should filter estimates with no projectId when projectId is NO_PROJECT and hasProjectsFeatureOnLC is true', () => {
    const estimates = [
      { id: '1', projectId: 'project1', status: EstimationStatusTypes.None }, { id: '2', projectId: null, status: EstimationStatusTypes.None },
      { id: '3', projectId: undefined, status: 'Draft'},
      { id: '4', projectId: '', status: 'Lost'},
    ] as EstimateInfo[];
    const result = jobsPageConfig.configurePage(true, NO_PROJECT, estimates);

    expect(result).toEqual([{ id: '2', projectId: null, status: EstimationStatusTypes.None }, { id: '3', projectId: undefined, status: EstimationStatusTypes.None }, { id: '4', projectId: '', status: EstimationStatusTypes.None },] as EstimateInfo[]);
  });

  it('should filter estimates with matching projectId when projectId is not null', () => {
    const estimates = [
      { id: '1', projectId: 'project1', status: EstimationStatusTypes.None },
      { id: '2', projectId: 'project2', status: EstimationStatusTypes.InProgress },
    ] as EstimateInfo[];
    const result = jobsPageConfig.configurePage(true, 'project1', estimates);

    expect(result).toEqual([{ id: '1', projectId: 'project1', status: EstimationStatusTypes.None }] as EstimateInfo[]);
  });

  it('should return the same estimates array when hasProjectsFeatureOnLC is false', () => {
    const estimates = [
      { id: '1', projectId: 'project1' },
      { id: '2', projectId: 'project2' },
    ] as EstimateInfo[];
    const result = jobsPageConfig.configurePage(false, null, estimates);

    expect(result).toEqual(estimates);
  });
  it('should have storageKey to jobs-user-state', () => {
    expect(jobsPageConfig.storageKey).toEqual('jobs-user-state');
  });

  it('should have resetSelectedData method that is empty', () => {
    jobsPageConfig.resetSelectedData();
    expect().nothing(); // the method body is empty so there is nothing to assert
  });

  it('should change the estimate status as "None" for unknown statuses', () => {
    const estimates = [
      { id: '1', projectId: 'project1', status: 'Draft' },
      { id: '2', projectId: 'project2', status: 'Won' },
    ] as EstimateInfo[];
    const result = jobsPageConfig.configurePage(true, 'project1', estimates);

    expect(result).toEqual([{ id: '1', projectId: 'project1', status: EstimationStatusTypes.None }] as EstimateInfo[]);
  });

});
