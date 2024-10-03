import { TestBed } from '@angular/core/testing';
import { EstimateGridColumnDefinition } from '@hcworkspace/shared/estimating/estimates/feature';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { AllJobsPageConfig } from './all-jobs-page-config';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { of } from 'rxjs';
import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';

describe('AllJobsPageConfig', () => {
  let allJobsPageConfig: AllJobsPageConfig;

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
      providers: [AllJobsPageConfig, EstimateGridColumnDefinition, { provide: AuthenticateApi, useFactory: () => authenticateApiStub }],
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

  it('should provide a storage key for saving grid state that is unique to the user per grid', () => {
    const authenticateApi: AuthenticateApi = TestBed.inject(AuthenticateApi);
    authenticateApi.userId$ = of('user-id-1');
    expect(allJobsPageConfig.gridOptions.stateStoring.storageKey).toEqual('all-jobs-user-state-user-id-1');
  });

  it('should set the sortOrder of createdDate column to desc', () => {

    const createdDateColumn = allJobsPageConfig.gridOptions.columns.find((column) => column.dataField === 'createdDate');
    expect(createdDateColumn.sortOrder).toEqual('desc');
  });

  it('should return the same estimates array passed as argument when you call configurePage method', () => {
    const estimates = [{ id: '1' }, { id: '2' }] as EstimateInfo[];
    const result = allJobsPageConfig.configurePage(false, 'project1', estimates);

    expect(result).toBe(estimates);
  });

  it('should set rowRenderingMode on virtual and sorting to multiple per grid', () => {
    expect(allJobsPageConfig.gridOptions.scrolling.rowRenderingMode).toEqual('virtual');
    expect(allJobsPageConfig.gridOptions.scrolling.mode).toEqual('virtual');
    expect(allJobsPageConfig.gridOptions.sorting.mode).toEqual('multiple');
  });
});
