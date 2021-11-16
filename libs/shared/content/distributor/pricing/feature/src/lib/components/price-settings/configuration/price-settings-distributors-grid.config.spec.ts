import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { PriceSettingsDistributorsGridConfig } from './price-settings-distributors-grid.config';
import { PriceSettingsDistributorsGridColumnDefinition } from './price-settings-distributors-grid-column-defenition';

describe('PriceSettingsDistributorsGridConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        PriceSettingsDistributorsGridConfig,
        PriceSettingsDistributorsGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  it('should provide the right columns to the distributors grid', () => {
    const dataFields = ['name', 'distributorId', 'distributorAddress'];
    const config = TestBed.inject(PriceSettingsDistributorsGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
