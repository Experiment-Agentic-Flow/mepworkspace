import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TypicalItemsGridConfig } from './work-breakdown-quantity-grid-config';
import { WorkBreakdownQuantityGridColumnDefinition } from './work-breakdown-quantity-grid-column-definition';

describe('TypicalItemsGridConfig', () => {
  beforeEach(() => {
    const columnDefinitionsStub = {
      name: { dataField: 'name', name: 'name' },
      quantity: { dataField: 'quantity', name: 'quantity' },
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        TypicalItemsGridConfig,
        { provide: WorkBreakdownQuantityGridColumnDefinition, useFactory: () => columnDefinitionsStub },
      ],
    });
  });

  // it('should provide the options when getGridOptions is called', () => {
  //   const config = TestBed.inject(TypicalItemsGridConfig);
  //   config.getGridOptions();

  //   expect(config.options.currencySymbol).toEqual('$');
  // });

  it('should provide the right columns to TypicalItemsGrid grid', () => {
    const columnNames = [
      'name',
      'quantity',
    ];

    const config = TestBed.inject(TypicalItemsGridConfig);

    expect(config.options.columns.length).toEqual(columnNames.length);
    columnNames.forEach((name, index) => {
      expect(config.options.columns[index].name).toEqual(name);
    });
  });
});
