import { TestBed } from '@angular/core/testing';
import { EstimateGridColumnDefinition } from '@hcworkspace/shared/estimating/estimates/feature';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { AllJobsGridConfig } from './all-jobs-grid-config';

describe('AllJobsGridConfig', () => {
  let service: AllJobsGridConfig;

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
    service = TestBed.inject(AllJobsGridConfig);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should provide the right columns to All Jobs grid', () => {
    const dataFields = ['name', 'projectId', 'estimatorName', 'createdDate'];
    const config = TestBed.inject(AllJobsGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);

    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should provide the default toolbar options for Jobs grid', () => {
    const config = TestBed.inject(AllJobsGridConfig);

    expect(config.options.toolbarOptions.items.length).toEqual(0);
    expect(config.options.toolbarOptions.visible).toBeFalsy();
  });
});
