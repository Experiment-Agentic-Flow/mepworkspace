import { TestBed } from '@angular/core/testing';
import { EstimateGridColumnDefinition } from '@hcworkspace/shared/estimating/estimates/feature';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { AllJobsPageConfig } from './all-jobs-page-config';

describe('AllJobsPageConfig', () => {
  let service: AllJobsPageConfig;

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
    service = TestBed.inject(AllJobsPageConfig);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should provide the right columns to All Jobs grid', () => {
    const dataFields = ['name', 'projectId', 'estimatorName', 'createdDate'];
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
});
