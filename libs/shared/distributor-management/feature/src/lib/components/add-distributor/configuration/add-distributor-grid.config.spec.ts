import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { AddDistributorGridColumnDefinition } from './add-distributor-grid-column-definition';
import { AddDistributorGridConfig } from './add-distributor-grid.config';

describe('AddDistributorGridConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        AddDistributorGridConfig,
        AddDistributorGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  it('should provide the right columns to item list grid', () => {
    const dataFields = ['distributorId', 'distributorName', 'distributorAddress', 'statusChangeDate', 'status'];
    const config = TestBed.inject(AddDistributorGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
