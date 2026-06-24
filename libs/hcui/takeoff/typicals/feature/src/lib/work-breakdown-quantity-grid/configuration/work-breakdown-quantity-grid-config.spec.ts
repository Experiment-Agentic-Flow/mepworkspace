import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TypicalWbsGridConfig } from './work-breakdown-quantity-grid-config';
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
        TypicalWbsGridConfig,
        { provide: WorkBreakdownQuantityGridColumnDefinition, useFactory: () => columnDefinitionsStub },
      ],
    });
  });

  it('should provide the options when getGridOptions is called', () => {
    const config = TestBed.inject(TypicalWbsGridConfig);
    config.getGridOptions();

    expect(config.options.columns[0].name).toEqual('name');
  });

  it('should provide the right columns to TypicalItemsGrid grid', () => {
    const columnNames = [
      'name',
      'quantity',
    ];

    const config = TestBed.inject(TypicalWbsGridConfig);

    expect(config.options.columns.length).toEqual(columnNames.length);
    columnNames.forEach((name, index) => {
      expect(config.options.columns[index].name).toEqual(name);
    });
  });

  it('should configure editing mode as cell so the grid is editable when first rendered in edit mode', () => {
    // Arrange & Act
    const config = TestBed.inject(TypicalWbsGridConfig);

    // Assert
    expect(config.options.editing.mode).toBe('cell');
  });
});
