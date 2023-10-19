import { TestBed } from '@angular/core/testing';
import { BomListAllGridConfig } from './bom-list-all-grid-config';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { BomListAllGridColumnDefinition } from './bom-list-all-grid-column-definition';

describe('BomListAllGridConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        BomListAllGridConfig,
        BomListAllGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  it('should provide the right columns to BOM List grid', () => {
    const dataFields = ['name', 'description', 'applicationName', 'createdDate', 'createdByName', 'lastUpdatedDate'];
    const config = TestBed.inject(BomListAllGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  describe('getGridOptions', () => {
    it('should  return the grid options', () => {
      const gridConfig = TestBed.inject(BomListAllGridConfig);
      const gridOptions = gridConfig.getGridOptions();

      expect(gridOptions).toEqual(gridConfig.options);
    });
  });
});
