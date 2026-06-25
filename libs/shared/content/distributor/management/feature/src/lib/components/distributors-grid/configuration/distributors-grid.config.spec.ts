import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DistributorsGridColumnDefinition } from './distributors-grid-column-definition';
import { DistributorsGridConfig } from './distributors-grid.config';

describe('DistributorsGridConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
      ],
      providers: [
        DistributorsGridConfig,
        DistributorsGridColumnDefinition,
      ],
    });
  });

  it('should provide the right columns to item list grid when showRelationsAdditionalColumns is true', () => {
    const dataFields = ['distributor.name', 'distributorAddress', 'emailAddresses', 'erpVendorCode', 'statusUtc', 'status', 'actions'];
    const config = TestBed.inject(DistributorsGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
