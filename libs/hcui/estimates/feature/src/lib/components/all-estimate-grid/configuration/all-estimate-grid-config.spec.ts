import { TestBed } from '@angular/core/testing';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { AllEstimateGridConfig } from './all-estimate-grid-config';

describe('AllEstimateGridConfig', () => {
  let service: AllEstimateGridConfig;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    });
    service = TestBed.inject(AllEstimateGridConfig);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should provide the right columns to Estimate grid', () => {
    const dataFields = ['name', 'estimateid'];
    const config = TestBed.inject(AllEstimateGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should provide the default toolbar options for Estimate grid', () => {
    const config = TestBed.inject(AllEstimateGridConfig);

    expect(config.options.toolbarOptions.items.length).toEqual(0);
    expect(config.options.toolbarOptions.visible).toBeFalsy();
  });
});
