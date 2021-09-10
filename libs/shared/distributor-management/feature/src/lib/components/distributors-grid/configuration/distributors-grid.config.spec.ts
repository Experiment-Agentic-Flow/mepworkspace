import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DistributorsGridColumnDefinition } from './distributors-grid-column-definition';
import { DistributorsGridConfig } from './distributors-grid.config';



describe('DistributorsGridConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        DistributorsGridConfig,
        DistributorsGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ],
    });
  });

  it('should provide the right columns to item list grid', () => {
    const dataFields = [
      'distributorId',
      'distributorName',
      'distributorAddress',
      'statusChangeDate',
      'status',
    ];
    const config = TestBed.inject(DistributorsGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
