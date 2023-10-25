import { TestBed } from '@angular/core/testing';
import { BomListGridConfig } from './bom-list-grid-config';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { BomListGridColumnDefinition } from './bom-list-grid-column-definition';
import {createGridOptions} from "@hcworkspace/shared/user-interface/mep-grid";

describe('BomListGridConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        BomListGridConfig,
        BomListGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  it('should provide the right columns to BOM List grid and right setup for pagination', () => {
    const dataFields = ['name', 'description', 'applicationName', 'createdDate', 'createdByName', 'lastUpdatedDate'];
    const config = TestBed.inject(BomListGridConfig);
    const allowedPageSizes: number[] = [25, 50, 100];

    expect(config.getGridOptions().columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.getGridOptions().columns[index].dataField).toEqual(dataField);
    });

    expect(config.options.paging.enabled).toEqual(true);
    expect(config.options.paging.pageIndex).toEqual(0);
    expect(config.options.paging.pageSize).toEqual(allowedPageSizes[0]);

    expect(config.options.pager.allowedPageSizes).toEqual(allowedPageSizes);
    expect(config.options.pager.showPageSizeSelector).toEqual(true);
    expect(config.options.pager.visible).toEqual(true);
  });

  describe('getGridOptions', () => {
    it('should return default grid options', () => {
      const gridConfig = TestBed.inject(BomListGridConfig);
      const gridOptions = gridConfig.getGridOptions();

      expect(gridOptions).toEqual(createGridOptions({
        columns: (gridConfig as any).getDefaultGridColumns(),
      }));
    });

    it('should return the grid options for My Bombs page', () => {
      const gridConfig = TestBed.inject(BomListGridConfig);
      const gridOptions = gridConfig.getGridOptions(true);

      expect(gridOptions).toEqual(createGridOptions({
        columns: (gridConfig as any).getMyBomsGridColumns(),
        paging: (gridConfig as any).getPagingConfig(),
        pager: (gridConfig as any).getPagerConfig(),
      }));
    });
  });
});
