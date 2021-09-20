import { TestBed, inject } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { EstimateGridConfig } from './estimate-grid-config';

describe('Service: EstimateGridConfig', () => {
  beforeEach(() => {
    const translocoServiceStub = {
      translate() {},
    };
    TestBed.configureTestingModule({
      providers: [EstimateGridConfig, { provide: TranslocoService, useFactory: () => translocoServiceStub }],
    });
  });

  it('should create', inject([EstimateGridConfig], (service: EstimateGridConfig) => {
    expect(service).toBeTruthy();
  }));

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
