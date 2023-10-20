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
    const dataFields = ['name', 'description', 'applicationName', 'projectName', 'createdDate'];
    const config = TestBed.inject(BomListAllGridConfig);

    const gridOptions = config.getGridOptions()

    expect(gridOptions.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(gridOptions.columns[index].dataField).toEqual(dataField);
    });
  });
});
