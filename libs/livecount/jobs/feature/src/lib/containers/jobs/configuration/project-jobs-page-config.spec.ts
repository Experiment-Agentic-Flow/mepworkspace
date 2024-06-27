import { TestBed } from '@angular/core/testing';
import { EstimateGridColumnDefinition } from '@hcworkspace/shared/estimating/estimates/feature';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ProjectJobsPageConfig } from './project-jobs-page-config';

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
      providers: [EstimateGridColumnDefinition],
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
});
