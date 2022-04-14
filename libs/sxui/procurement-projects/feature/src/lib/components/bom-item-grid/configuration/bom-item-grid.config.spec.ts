import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { BomGridColumnDefinition } from './bom-item-grid-column-definition';
import { BomGridConfig } from './bom-items-grid.config';

describe('BomGridConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        BomGridConfig,
        BomGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  it('should provide the right columns to Bom grid', () => {
    const dataFields = [
      'itemId',
      'manufacturer',
      'catalogNumber',
      'itemDescription',
      'itemType',
      'estimatePrice',
      'uom',
      'supplier',
      'supplierPrice',
      'lastUpdatedDate',
      'requiredQuantity',
      'orderedQuantity',
      'outstandingQuantity',
      'order',
    ];
    const config = TestBed.inject(BomGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  describe('getGridOptions', () => {
    it('should  return the grid options', () => {
      const gridConfig = TestBed.inject(BomGridConfig);
      const gridOptions = gridConfig.getGridOptions();

      expect(gridOptions).toEqual(gridConfig.options);
    });
  });
});
