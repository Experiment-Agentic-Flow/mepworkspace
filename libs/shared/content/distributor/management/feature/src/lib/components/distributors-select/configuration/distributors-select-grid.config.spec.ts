import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DistributorsSelectGridConfig } from './distributors-select-grid.config';
import { DistributorsSelectGridColumnDefinition } from './distributors-select-grid-column-defenition';

describe('PriceSettingsDistributorsGridConfig', () => {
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
        DistributorsSelectGridConfig,
        DistributorsSelectGridColumnDefinition,
      ],
    });
  });

  it('should provide the right columns to the distributors grid', () => {
    const dataFields = ['distributor.name', 'distributorAddress'];
    const config = TestBed.inject(DistributorsSelectGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
