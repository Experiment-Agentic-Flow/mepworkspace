import { TestBed } from '@angular/core/testing';
import { EstimateGridColumnDefinition } from '@hcworkspace/shared/estimating/estimates/feature';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { JobsGridConfig } from './jobs-grid-config';

describe('JobsGridConfig', () => {
  let service: JobsGridConfig;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        EstimateGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
    service = TestBed.inject(JobsGridConfig);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should provide the right columns to Jobs grid', () => {
    const dataFields = ['name', 'createdDate'];
    const config = TestBed.inject(JobsGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);

    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });

    expect(config.options.columns[0].width).toEqual('40%');
  });

  it('should provide the default toolbar options for Jobs grid', () => {
    const config = TestBed.inject(JobsGridConfig);

    expect(config.options.toolbarOptions.items.length).toEqual(0);
    expect(config.options.toolbarOptions.visible).toBeFalsy();
  });
});
