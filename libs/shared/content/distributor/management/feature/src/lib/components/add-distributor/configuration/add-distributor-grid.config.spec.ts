import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AddDistributorGridColumnDefinition } from './add-distributor-grid-column-definition';
import { AddDistributorGridConfig } from './add-distributor-grid.config';

describe('AddDistributorGridConfig', () => {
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
        AddDistributorGridConfig,
        AddDistributorGridColumnDefinition,
      ],
    });
  });

  it('should provide the right columns to item list grid', () => {
    const dataFields = ['name', 'distributorAddress', 'distance', 'status'];
    const config = TestBed.inject(AddDistributorGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
