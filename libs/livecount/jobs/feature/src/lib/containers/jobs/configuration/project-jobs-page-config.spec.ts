import { TestBed } from '@angular/core/testing';
import { EstimateGridColumnDefinition } from '@hcworkspace/shared/estimating/estimates/feature';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ProjectJobsPageConfig } from './project-jobs-page-config';
import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { of } from 'rxjs';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

describe('JobsGridConfig', () => {
  let jobsPageConfig: ProjectJobsPageConfig;
  const authenticateApiStub = {
    userId$: of('user-id-1'),
  };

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
      providers: [ProjectJobsPageConfig, EstimateGridColumnDefinition, { provide: AuthenticateApi, useFactory: () => authenticateApiStub }],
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
    const dataFields = ['name', 'createdDate'];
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
      { id: '1', projectId: 'project1' }, { id: '2', projectId: null },
      { id: '3', projectId: undefined },
      { id: '4', projectId: '' },
    ] as EstimateInfo[];
    const result = jobsPageConfig.configurePage(true, NO_PROJECT, estimates);

    expect(result).toEqual([{ id: '2', projectId: null }, { id: '3', projectId: undefined },{ id: '4', projectId: '' },] as EstimateInfo[]);
  });

  it('should filter estimates with matching projectId when projectId is not null', () => {
    const estimates = [
      { id: '1', projectId: 'project1' },
      { id: '2', projectId: 'project2' },
    ] as EstimateInfo[];
    const result = jobsPageConfig.configurePage(true, 'project1', estimates);

    expect(result).toEqual([{ id: '1', projectId: 'project1' }] as EstimateInfo[]);
  });

  it('should return the same estimates array when hasProjectsFeatureOnLC is false', () => {
    const estimates = [
      { id: '1', projectId: 'project1' },
      { id: '2', projectId: 'project2' },
    ] as EstimateInfo[];
    const result = jobsPageConfig.configurePage(false, null, estimates);

    expect(result).toEqual(estimates);
  });

  it('should provide a storage key for saving grid state that is unique to the user per grid', () => {
    const authenticateApi: AuthenticateApi = TestBed.inject(AuthenticateApi);
    authenticateApi.userId$ = of('user-id-1');
    expect(jobsPageConfig.gridOptions.stateStoring.storageKey).toEqual('jobs-user-state-user-id-1');
  });

});
