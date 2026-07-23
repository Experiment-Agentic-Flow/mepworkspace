import { TestBed } from '@angular/core/testing';
import { BomListGridConfig } from './bom-list-grid-config';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BomListGridColumnDefinition } from './bom-list-grid-column-definition';
import { createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

describe('BomListGridConfig', () => {
  beforeEach(() => {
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
      providers: [BomListGridConfig, BomListGridColumnDefinition],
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

    expect(config.getGridOptions().paging.enabled).toEqual(true);
    expect(config.getGridOptions().paging.pageIndex).toEqual(0);
    expect(config.getGridOptions().paging.pageSize).toEqual(allowedPageSizes[0]);

    expect(config.getGridOptions().pager.allowedPageSizes).toEqual(allowedPageSizes);
    expect(config.getGridOptions().pager.showPageSizeSelector).toEqual(true);
    expect(config.getGridOptions().pager.visible).toEqual(true);
  });

  describe('getGridOptions', () => {
    it('should return default grid options', () => {
      const gridConfig = TestBed.inject(BomListGridConfig);
      const gridOptions = gridConfig.getGridOptions();

      expect(gridOptions).toEqual(
        createGridOptions({
          columns: (gridConfig as any).getDefaultGridColumns(),
          paging: (gridConfig as any).getPagingConfig(),
          pager: (gridConfig as any).getPagerConfig(),
        })
      );
    });

    it('should return the grid options for My Bombs page', () => {
      const gridConfig = TestBed.inject(BomListGridConfig);
      const gridOptions = gridConfig.getGridOptions(true);

      expect(gridOptions).toEqual(
        createGridOptions({
          columns: (gridConfig as any).getMyBomsGridColumns(),
          paging: (gridConfig as any).getPagingConfig(),
          pager: (gridConfig as any).getPagerConfig(),
        })
      );
    });
  });
});
