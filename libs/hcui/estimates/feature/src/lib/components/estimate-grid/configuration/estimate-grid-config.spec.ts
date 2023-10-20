import { TestBed } from '@angular/core/testing';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { EstimateGridConfig } from './estimate-grid-config';

describe('EstimateGridConfig', () => {
  let service: EstimateGridConfig;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    });
    service = TestBed.inject(EstimateGridConfig);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should provide the right columns to Estimate grid', () => {
    const dataFields = ['name', 'estimateid', 'status', 'dueDate', 'industry', 'createdDate', 'estimatorName'];
    const config = TestBed.inject(EstimateGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should provide the default toolbar options for Estimate grid', () => {
    const config = TestBed.inject(EstimateGridConfig);

    expect(config.options.toolbarOptions.items.length).toEqual(0);
    expect(config.options.toolbarOptions.visible).toBeFalsy();
  });
});
