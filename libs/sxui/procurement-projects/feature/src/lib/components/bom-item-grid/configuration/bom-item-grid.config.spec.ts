import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { BomGridColumnDefinition } from './bom-item-grid-column-definition';
import { BomItemGridConfig } from './bom-item-grid.config';

describe('BomItemGridConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        BomItemGridConfig,
        BomGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  it('should provide the right columns to Bom grid', () => {
    const dataFields = [
      'itemId',
      'manufacturerName',
      'catalogNumber',
      'itemDescription',
      'itemType',
      'sourcePrice',
      'priceQuantity',
      'supplierName',
      'supplierPrice',
      'lastUpdatedDate',
      'requiredQuantity',
      'orderedQuantity',
      'outstandingQuantity',
      'order',
    ];
    const config = TestBed.inject(BomItemGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  describe('getGridOptions', () => {
    it('should  return the grid options', () => {
      const gridConfig = TestBed.inject(BomItemGridConfig);
      const gridOptions = gridConfig.getGridOptions();

      expect(gridOptions).toEqual(gridConfig.options);
    });
  });
});
