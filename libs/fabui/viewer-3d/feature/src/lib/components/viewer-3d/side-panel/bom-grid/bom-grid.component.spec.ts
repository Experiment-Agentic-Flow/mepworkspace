import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { BomPartsDataSourceBuilderService } from '@hcworkspace/fabui/viewer3D/data-access';
import { BOMItem } from '@hcworkspace/fabui/viewer3D/models';
import { TranslocoService } from '@jsverse/transloco';
import { DxDataGridTypes } from 'devextreme-angular/ui/data-grid';
import DataSource from 'devextreme/data/data_source';
import { exportDataGrid } from 'devextreme/excel_exporter';
import { Workbook } from 'exceljs';
import { BomGridComponent } from './bom-grid.component';

jest.mock('devextreme/excel_exporter', () => ({
  exportDataGrid: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('exceljs', () => ({
  Workbook: jest.fn(),
}));

jest.mock('file-saver', () => ({
  __esModule: true,
  default: jest.fn(),
}));

const mockExportDataGrid = exportDataGrid as jest.Mock;

describe('BomGridComponent', () => {
  let fixture: ComponentFixture<BomGridComponent>;
  let component: BomGridComponent;
  let bomDataSourceServiceMock: { getDataSource: jest.Mock; setBomGroupColumns: jest.Mock };
  let translocoServiceMock: { translate: jest.Mock };

  const mockDataSource = {} as DataSource;

  const sampleItems: BOMItem[] = [
    {
      id: '1',
      partId: 'p1',
      productName: 'Steel Pipe',
      domain: 'Mechanical',
      category: 'Pipe',
      partType: 'Standard',
      quantity: 2,
      status: 'active',
    },
  ];

  const createGridInstance = () => ({
    showColumnChooser: jest.fn(),
    hideColumnChooser: jest.fn(),
    state: jest.fn(),
    getSelectedRowsData: jest.fn(),
    isRowSelected: jest.fn(),
    selectRows: jest.fn(),
    deselectRows: jest.fn(),
    clearSelection: jest.fn(),
    repaint: jest.fn(),
    option: jest.fn(),
    getVisibleRows: jest.fn().mockReturnValue([]),
    columnCount: jest.fn().mockReturnValue(0),
    columnOption: jest.fn(),
  });

  beforeEach(async () => {
    jest.resetAllMocks();

    bomDataSourceServiceMock = {
      getDataSource: jest.fn().mockReturnValue(mockDataSource),
      setBomGroupColumns: jest.fn(),
    };
    translocoServiceMock = { translate: jest.fn() };

    mockExportDataGrid.mockResolvedValue(undefined);
    (Workbook as jest.Mock).mockReturnValue({
      addWorksheet: jest.fn().mockReturnValue({}),
      csv: { writeBuffer: jest.fn().mockResolvedValue(new ArrayBuffer(8)) },
    });

    await TestBed.configureTestingModule({
      imports: [BomGridComponent],
      providers: [{ provide: TranslocoService, useValue: translocoServiceMock }],
    })
      .overrideComponent(BomGridComponent, {
        set: {
          template: '<div></div>',
          providers: [{ provide: BomPartsDataSourceBuilderService, useValue: bomDataSourceServiceMock }],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(BomGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should call getDataSource and assign dataSource', () => {
      expect(bomDataSourceServiceMock.getDataSource).toHaveBeenCalledWith(undefined, undefined, '');
      expect(component.dataSource).toBe(mockDataSource);
    });

    it('should call setBomGroupColumns with default visible fields before getDataSource', () => {
      const setBomOrder = bomDataSourceServiceMock.setBomGroupColumns.mock.invocationCallOrder[0];
      const getDataSourceOrder = bomDataSourceServiceMock.getDataSource.mock.invocationCallOrder[0];
      expect(setBomOrder).toBeLessThan(getDataSourceOrder);
    });

    it('should call setBomGroupColumns with default visible DX fields on init', () => {
      expect(bomDataSourceServiceMock.setBomGroupColumns).toHaveBeenCalledWith([
        'productName',
        'domain',
        'category',
        'size',
      ]);
    });
  });

  describe('formatWeight', () => {
    it('should convert kg to lb for en-US locale', () => {
      Object.defineProperty(navigator, 'language', { value: 'en-US', configurable: true });
      expect(component.formatWeight(1.5)).toBe('3.31 lb');
    });

    it('should display kg for non en-US locale', () => {
      Object.defineProperty(navigator, 'language', { value: 'de-DE', configurable: true });
      expect(component.formatWeight(1.5)).toBe('1.50 kg');
    });

    it('should return dash when value is undefined', () => {
      expect(component.formatWeight(undefined)).toBe('-');
    });

    it('should return dash when value is null', () => {
      expect(component.formatWeight(null)).toBe('-');
    });

    it('should format zero value to dash', () => {
      Object.defineProperty(navigator, 'language', { value: 'en-US', configurable: true });
      expect(component.formatWeight(0)).toBe('-');
    });
  });

  describe('formatLength', () => {
    it('should format mm value in imperial for en-US locale', () => {
      // 304.8mm = 1 foot exactly
      Object.defineProperty(navigator, 'language', { value: 'en-US', configurable: true });
      expect(component.formatLength(304.8)).toBe(`1'`);
    });

    it('should format mm value in metric for non en-US locale', () => {
      Object.defineProperty(navigator, 'language', { value: 'de-DE', configurable: true });
      expect(component.formatLength(500)).toBe('500 mm');
    });

    it('should return dash when value is undefined', () => {
      expect(component.formatLength(undefined)).toBe('-');
    });

    it('should return dash when value is null', () => {
      expect(component.formatLength(null)).toBe('-');
    });
  });

  describe('toggleColumnChooser', () => {
    it('should do nothing when dataGrid instance is not available', () => {
      expect(() => component.toggleColumnChooser()).not.toThrow();
    });

    it('should call showColumnChooser when dataGrid instance is available', fakeAsync(() => {
      const gridInstance = createGridInstance();
      component.dataGrid = { instance: gridInstance } as any;

      component.toggleColumnChooser();

      expect(gridInstance.showColumnChooser).toHaveBeenCalledTimes(1);
      tick(200);
    }));

    it('should cancel the previous timeout when called a second time', fakeAsync(() => {
      const gridInstance = createGridInstance();
      component.dataGrid = { instance: gridInstance } as any;

      component.toggleColumnChooser();
      component.toggleColumnChooser();

      expect(gridInstance.showColumnChooser).toHaveBeenCalledTimes(2);
      tick(200);
    }));
  });

  describe('getGridState', () => {
    it('should return state from grid instance', () => {
      const state = { columns: [] };
      const gridInstance = createGridInstance();
      gridInstance.state.mockReturnValue(state);
      component.dataGrid = { instance: gridInstance } as any;

      expect(component.getGridState()).toBe(state);
    });

    it('should return undefined when dataGrid is not available', () => {
      expect(component.getGridState()).toBeUndefined();
    });
  });

  describe('applyGridState', () => {
    it('should call instance.state with selection keys stripped from the provided state', () => {
      const state = { columns: [], selectedRowKeys: ['key1'], selectionFilter: ['id', '=', '1'] };
      const gridInstance = createGridInstance();
      component.dataGrid = { instance: gridInstance } as any;

      component.applyGridState(state);

      expect(gridInstance.state).toHaveBeenCalledWith({ columns: [] });
    });

    it('should do nothing when dataGrid is not available', () => {
      expect(() => component.applyGridState({ columns: [] })).not.toThrow();
    });

    it('should do nothing when state is null', () => {
      const gridInstance = createGridInstance();
      component.dataGrid = { instance: gridInstance } as any;

      component.applyGridState(null);

      expect(gridInstance.state).not.toHaveBeenCalled();
    });

    it('should do nothing when state is undefined', () => {
      const gridInstance = createGridInstance();
      component.dataGrid = { instance: gridInstance } as any;

      component.applyGridState(undefined);

      expect(gridInstance.state).not.toHaveBeenCalled();
    });
  });

  describe('stateStoring', () => {
    describe('customSave', () => {
      it('should write state to localStorage under the grid state key, stripping selectedRowKeys and selectionFilter', () => {
        // Arrange
        const setItemSpy = jest.spyOn(Storage.prototype, 'setItem');
        const state = { columns: [{ dataField: 'name' }], selectedRowKeys: ['k1'], selectionFilter: ['id', '=', '1'] };

        // Act
        component.stateStoring.customSave!(state as object);

        // Assert
        expect(setItemSpy).toHaveBeenCalledWith(
          'dataGridStorage',
          JSON.stringify({ columns: [{ dataField: 'name' }] })
        );
      });

      it('should not throw when localStorage.setItem throws', () => {
        // Arrange
        jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
          throw new Error('QuotaExceededError');
        });

        // Act & Assert
        expect(() => component.stateStoring.customSave!({ columns: [] })).not.toThrow();
      });
    });

    describe('customLoad', () => {
      it('should resolve with parsed state when localStorage contains a value for the grid state key', async () => {
        // Arrange
        const stored = { columns: [{ dataField: 'name', visible: true }] };
        jest.spyOn(Storage.prototype, 'getItem').mockReturnValue(JSON.stringify(stored));

        // Act
        const result = await component.stateStoring.customLoad!();

        // Assert
        expect(result).toEqual(stored);
      });

      it('should resolve with null when localStorage has no entry for the grid state key', async () => {
        // Arrange
        jest.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);

        // Act
        const result = await component.stateStoring.customLoad!();

        // Assert
        expect(result).toBeNull();
      });

      it('should resolve with null when stored JSON is malformed', async () => {
        // Arrange
        jest.spyOn(Storage.prototype, 'getItem').mockReturnValue('{invalid json');

        // Act
        const result = await component.stateStoring.customLoad!();

        // Assert
        expect(result).toBeNull();
      });
    });
  });

  describe('hideColumnChooser', () => {
    it('should call hideColumnChooser on the grid instance', () => {
      const gridInstance = createGridInstance();
      component.dataGrid = { instance: gridInstance } as any;

      component.hideColumnChooser();

      expect(gridInstance.hideColumnChooser).toHaveBeenCalledTimes(1);
    });

    it('should do nothing when dataGrid is not available', () => {
      expect(() => component.hideColumnChooser()).not.toThrow();
    });
  });

  describe('applyExternalSelection', () => {
    it('should do nothing when dataGrid instance is not available', () => {
      expect(() => component.applyExternalSelection(sampleItems)).not.toThrow();
    });

    it('should call clearSelection when items array is empty', () => {
      const gridInstance = createGridInstance();
      component.dataGrid = { instance: gridInstance } as any;

      component.applyExternalSelection([]);

      expect(gridInstance.clearSelection).toHaveBeenCalledTimes(1);
      expect(gridInstance.selectRows).not.toHaveBeenCalled();
    });

    it('should call selectRows with the item ids when items are provided', () => {
      const gridInstance = createGridInstance();
      component.dataGrid = { instance: gridInstance } as any;

      component.applyExternalSelection(sampleItems);

      expect(gridInstance.selectRows).toHaveBeenCalledWith([sampleItems[0].id], false);
      expect(gridInstance.clearSelection).not.toHaveBeenCalled();
    });

    it('should populate selectedRowsMap before calling selectRows so onSelectionChanged emits correctly', () => {
      const gridInstance = createGridInstance();
      // Simulate individual-row path in onSelectionChanged being triggered after selectRows
      gridInstance.option.mockReturnValue(['id', '=', sampleItems[0].id]);
      gridInstance.getVisibleRows.mockReturnValue([{ rowType: 'data', key: sampleItems[0].id, data: sampleItems[0] }]);
      gridInstance.isRowSelected.mockReturnValue(true);
      component.dataGrid = { instance: gridInstance } as any;
      const emitSpy = jest.spyOn(component.itemsSelected, 'emit');

      component.applyExternalSelection(sampleItems);
      // Manually trigger what selectRows would fire
      component.onSelectionChanged({} as DxDataGridTypes.SelectionChangedEvent);

      expect(emitSpy).toHaveBeenCalledWith(sampleItems);
    });
  });

  describe('onExportGrid', () => {
    it('should do nothing when dataGrid instance is not available', () => {
      component.onExportGrid();

      expect(mockExportDataGrid).not.toHaveBeenCalled();
    });

    it('should call exportDataGrid with the grid instance when available', () => {
      const gridInstance = createGridInstance();
      component.dataGrid = { instance: gridInstance } as any;

      component.onExportGrid();

      expect(mockExportDataGrid).toHaveBeenCalledWith(
        expect.objectContaining({
          component: gridInstance,
          autoFilterEnabled: true,
        })
      );
    });
  });

  describe('onRowClick', () => {
    it('should return early when the click target is inside a dx-command-select cell', () => {
      const td = document.createElement('td');
      td.classList.add('dx-command-select');
      const span = document.createElement('span');
      td.appendChild(span);

      const event = { event: { target: span } } as unknown as DxDataGridTypes.RowClickEvent;

      expect(() => component.onRowClick(event)).not.toThrow();
    });

    it('should return early when clicking a dx-select-checkbox element', () => {
      const div = document.createElement('div');
      div.classList.add('dx-select-checkbox');
      const span = document.createElement('span');
      div.appendChild(span);

      const event = { event: { target: span } } as unknown as DxDataGridTypes.RowClickEvent;

      expect(() => component.onRowClick(event)).not.toThrow();
    });

    it('should return early when clicking a dx-checkbox element', () => {
      const div = document.createElement('div');
      div.classList.add('dx-checkbox');
      const span = document.createElement('span');
      div.appendChild(span);

      const event = { event: { target: span } } as unknown as DxDataGridTypes.RowClickEvent;

      expect(() => component.onRowClick(event)).not.toThrow();
    });

    it('should not throw for a regular data row click', () => {
      const div = document.createElement('div');
      const event = {
        rowType: 'data',
        event: { target: div },
        key: 'row-1',
      } as unknown as DxDataGridTypes.RowClickEvent;

      expect(() => component.onRowClick(event)).not.toThrow();
    });

    it('should call selectRows and update map when clicking an unselected data row', () => {
      const gridInstance = createGridInstance();
      gridInstance.isRowSelected.mockReturnValue(false);
      component.dataGrid = { instance: gridInstance } as any;
      const div = document.createElement('div');
      const rowData = sampleItems[0];
      const event = {
        rowType: 'data',
        event: { target: div },
        key: rowData.id,
        data: rowData,
      } as unknown as DxDataGridTypes.RowClickEvent;

      component.onRowClick(event);

      expect(gridInstance.selectRows).toHaveBeenCalledWith([rowData.id], true);
      expect(gridInstance.deselectRows).not.toHaveBeenCalled();
    });

    it('should call deselectRows and remove from map when clicking an already-selected data row', () => {
      const gridInstance = createGridInstance();
      gridInstance.isRowSelected.mockReturnValue(true);
      component.dataGrid = { instance: gridInstance } as any;
      const div = document.createElement('div');
      const rowData = sampleItems[0];
      const event = {
        rowType: 'data',
        event: { target: div },
        key: rowData.id,
        data: rowData,
      } as unknown as DxDataGridTypes.RowClickEvent;

      component.onRowClick(event);

      expect(gridInstance.deselectRows).toHaveBeenCalledWith([rowData.id]);
      expect(gridInstance.selectRows).not.toHaveBeenCalled();
    });

    it('should handle null event gracefully', () => {
      const event = { event: null } as unknown as DxDataGridTypes.RowClickEvent;

      expect(() => component.onRowClick(event)).not.toThrow();
    });
  });

  describe('onSelectionChanged', () => {
    it('should return early and not emit when dataGrid instance is not available', () => {
      const emitSpy = jest.spyOn(component.itemsSelected, 'emit');

      component.onSelectionChanged({} as DxDataGridTypes.SelectionChangedEvent);

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should call getSelectedRowsData and emit all rows when selectionFilter is null (Select All)', async () => {
      const gridInstance = createGridInstance();
      gridInstance.option.mockReturnValue(null); // selectionFilter = null = Select All
      gridInstance.getSelectedRowsData.mockResolvedValue(sampleItems);
      component.dataGrid = { instance: gridInstance } as any;
      const emitSpy = jest.spyOn(component.itemsSelected, 'emit');

      component.onSelectionChanged({} as DxDataGridTypes.SelectionChangedEvent);
      await Promise.resolve(); // flush microtask

      expect(gridInstance.getSelectedRowsData).toHaveBeenCalled();
      expect(emitSpy).toHaveBeenCalledWith(sampleItems);
      expect(component.selectedItemsCount).toBe(sampleItems.length);
    });

    it('should clear map and emit empty array when selectionFilter is empty (Deselect All)', () => {
      const gridInstance = createGridInstance();
      gridInstance.option.mockReturnValue([]); // selectionFilter = [] = none selected
      component.dataGrid = { instance: gridInstance } as any;
      const emitSpy = jest.spyOn(component.itemsSelected, 'emit');

      component.onSelectionChanged({} as DxDataGridTypes.SelectionChangedEvent);

      expect(gridInstance.getSelectedRowsData).not.toHaveBeenCalled();
      expect(emitSpy).toHaveBeenCalledWith([]);
      expect(component.selectedItemsCount).toBe(0);
    });

    it('should use visible rows and isRowSelected to build emit list without calling getSelectedRowsData (individual row)', () => {
      // Arrange
      const gridInstance = createGridInstance();
      const rowData = sampleItems[0];
      gridInstance.option.mockReturnValue(['id', '=', rowData.id]); // non-empty filter = individual row
      gridInstance.getVisibleRows.mockReturnValue([{ rowType: 'data', key: rowData.id, data: rowData }]);
      gridInstance.isRowSelected.mockReturnValue(true);
      component.dataGrid = { instance: gridInstance } as any;
      const emitSpy = jest.spyOn(component.itemsSelected, 'emit');

      // Act
      component.onSelectionChanged({} as DxDataGridTypes.SelectionChangedEvent);

      // Assert
      expect(gridInstance.getSelectedRowsData).not.toHaveBeenCalled();
      expect(emitSpy).toHaveBeenCalledWith([rowData]);
      expect(component.selectedItemsCount).toBe(1);
    });

    it('should remove deselected visible rows from the emit list without calling getSelectedRowsData', () => {
      // Arrange
      const gridInstance = createGridInstance();
      const rowData = sampleItems[0];
      gridInstance.option.mockReturnValue(['id', '=', rowData.id]);
      gridInstance.getVisibleRows.mockReturnValue([{ rowType: 'data', key: rowData.id, data: rowData }]);
      gridInstance.isRowSelected.mockReturnValue(false); // row was deselected
      component.dataGrid = { instance: gridInstance } as any;
      const emitSpy = jest.spyOn(component.itemsSelected, 'emit');

      // Act
      component.onSelectionChanged({} as DxDataGridTypes.SelectionChangedEvent);

      // Assert
      expect(gridInstance.getSelectedRowsData).not.toHaveBeenCalled();
      expect(emitSpy).toHaveBeenCalledWith([]);
    });

    it('should skip non-data rows returned by getVisibleRows', () => {
      // Arrange
      const gridInstance = createGridInstance();
      gridInstance.option.mockReturnValue(['id', '=', 'some-id']);
      gridInstance.getVisibleRows.mockReturnValue([
        { rowType: 'group', key: 'group-1', data: {} },
        { rowType: 'groupFooter', key: 'gf-1', data: {} },
      ]);
      component.dataGrid = { instance: gridInstance } as any;
      const emitSpy = jest.spyOn(component.itemsSelected, 'emit');

      // Act
      component.onSelectionChanged({} as DxDataGridTypes.SelectionChangedEvent);

      // Assert
      expect(gridInstance.isRowSelected).not.toHaveBeenCalled();
      expect(emitSpy).toHaveBeenCalledWith([]);
    });
  });

  describe('formatGroupQuantity', () => {
    it('should format an integer without decimal places', () => {
      expect(component.formatGroupQuantity({ value: 1500, valueText: '' })).toBe('1,500');
    });

    it('should return 0 when value is null', () => {
      expect(component.formatGroupQuantity({ value: null as unknown as number, valueText: '' })).toBe('0');
    });

    it('should format a small integer', () => {
      expect(component.formatGroupQuantity({ value: 3, valueText: '' })).toBe('3');
    });
  });

  describe('formatGroupWeight', () => {
    it('should format weight with 2 decimal places and lb suffix', () => {
      expect(component.formatGroupWeight({ value: 5.1, valueText: '' })).toBe('5.10 lb');
    });

    it('should return 0.00 lb when value is null', () => {
      expect(component.formatGroupWeight({ value: null as unknown as number, valueText: '' })).toBe('0.00 lb');
    });
  });

  describe('formatGroupLength', () => {
    it('should format length with 2 decimal places and ft suffix', () => {
      expect(component.formatGroupLength({ value: 12.5, valueText: '' })).toBe('12.50 ft');
    });

    it('should return 0.00 ft when value is null', () => {
      expect(component.formatGroupLength({ value: null as unknown as number, valueText: '' })).toBe('0.00 ft');
    });
  });

  describe('formatGroupCount', () => {
    it('should return translated string when translocoService provides one', () => {
      translocoServiceMock.translate.mockReturnValue('Count: 42');

      const result = component.formatGroupCount({ value: 42, valueText: '' });

      expect(translocoServiceMock.translate).toHaveBeenCalledWith('viewer3D.summary.count', { count: '42' });
      expect(result).toBe('Count: 42');
    });

    it('should fall back to Count: <n> when translate returns undefined', () => {
      translocoServiceMock.translate.mockReturnValue(undefined);

      expect(component.formatGroupCount({ value: 5, valueText: '' })).toBe('Count: 5');
    });
  });

  describe('formatSelectedItemsCount', () => {
    it('should return translated string when translocoService provides one', () => {
      translocoServiceMock.translate.mockReturnValue('3 items selected');

      const result = component.formatSelectedItemsCount();

      expect(result).toBe('3 items selected');
    });

    it('should fall back to <n> selected when translate returns undefined', () => {
      translocoServiceMock.translate.mockReturnValue(undefined);
      component.selectedItemsCount = 7;

      expect(component.formatSelectedItemsCount()).toBe('7 selected');
    });
  });

  describe('onOptionChanged', () => {
    it('should always emit gridOptionChanged', () => {
      // Arrange
      const emitSpy = jest.spyOn(component.gridOptionChanged, 'emit');
      const event = { fullName: 'columns[0].sortOrder' } as DxDataGridTypes.OptionChangedEvent;

      // Act
      component.onOptionChanged(event);

      // Assert
      expect(emitSpy).toHaveBeenCalledWith(event);
    });

    it('should schedule a BOM group field sync when a .visible option changes', fakeAsync(() => {
      // Arrange
      const gridInstance = createGridInstance();
      gridInstance.columnCount.mockReturnValue(1);
      gridInstance.columnOption.mockImplementation((i: number, prop: string) => {
        if (prop === 'dataField') return 'domain';
        if (prop === 'visible') return true;
        if (prop === 'groupIndex') return -1;
        return undefined;
      });
      component.dataGrid = { instance: gridInstance } as any;

      // Act
      component.onOptionChanged({ fullName: 'columns[0].visible' } as DxDataGridTypes.OptionChangedEvent);
      tick(300);

      // Assert � syncBomGroupFieldsWithGrid fired and called the service
      expect(bomDataSourceServiceMock.setBomGroupColumns).toHaveBeenCalledWith(expect.arrayContaining(['domain']));
    }));

    it('should schedule a BOM group field sync when a .groupIndex option changes', fakeAsync(() => {
      // Arrange
      const gridInstance = createGridInstance();
      gridInstance.columnCount.mockReturnValue(1);
      gridInstance.columnOption.mockImplementation((i: number, prop: string) => {
        if (prop === 'dataField') return 'size';
        if (prop === 'visible') return false;
        if (prop === 'groupIndex') return 0; // column is grouped
        return undefined;
      });
      component.dataGrid = { instance: gridInstance } as any;

      // Act
      component.onOptionChanged({ fullName: 'columns[0].groupIndex' } as DxDataGridTypes.OptionChangedEvent);
      tick(300);

      // Assert � size is included because groupIndex >= 0
      expect(bomDataSourceServiceMock.setBomGroupColumns).toHaveBeenCalledWith(expect.arrayContaining(['size']));
    }));

    it('should not schedule a BOM group field sync for unrelated option changes', fakeAsync(() => {
      // Arrange
      jest.clearAllMocks(); // clear the ngOnInit call to setBomGroupColumns
      const emitSpy = jest.spyOn(component.gridOptionChanged, 'emit');

      // Act
      component.onOptionChanged({ fullName: 'columns[0].width' } as DxDataGridTypes.OptionChangedEvent);
      tick(300);

      // Assert � emit was called but setBomGroupColumns was not triggered again
      expect(emitSpy).toHaveBeenCalled();
      expect(bomDataSourceServiceMock.setBomGroupColumns).not.toHaveBeenCalled();
    }));

    it('should debounce rapid column visibility changes into a single sync call', fakeAsync(() => {
      // Arrange
      const gridInstance = createGridInstance();
      gridInstance.columnCount.mockReturnValue(0);
      component.dataGrid = { instance: gridInstance } as any;
      jest.clearAllMocks();

      // Act � fire 3 changes in quick succession
      component.onOptionChanged({ fullName: 'columns[0].visible' } as DxDataGridTypes.OptionChangedEvent);
      component.onOptionChanged({ fullName: 'columns[1].visible' } as DxDataGridTypes.OptionChangedEvent);
      component.onOptionChanged({ fullName: 'columns[2].visible' } as DxDataGridTypes.OptionChangedEvent);
      tick(300);

      // Assert � only one sync fired
      expect(bomDataSourceServiceMock.setBomGroupColumns).toHaveBeenCalledTimes(1);
    }));
  });

  describe('syncBomGroupFieldsWithGrid (via onOptionChanged)', () => {
    it('should pass only visible BOM-groupable fields to setBomGroupColumns', fakeAsync(() => {
      // Arrange � domain visible, category hidden, size grouped, partType hidden
      const gridInstance = createGridInstance();
      gridInstance.columnCount.mockReturnValue(5);
      gridInstance.columnOption.mockImplementation((i: number, prop: string) => {
        const cols = [
          { dataField: 'productName', visible: true, groupIndex: -1 },
          { dataField: 'domain', visible: true, groupIndex: -1 },
          { dataField: 'category', visible: false, groupIndex: -1 },
          { dataField: 'size', visible: false, groupIndex: 0 },
          { dataField: 'partType', visible: false, groupIndex: -1 },
        ];
        const col = cols[i];
        if (prop === 'dataField') return col?.dataField;
        if (prop === 'visible') return col?.visible;
        if (prop === 'groupIndex') return col?.groupIndex;
        return undefined;
      });
      component.dataGrid = { instance: gridInstance } as any;
      jest.clearAllMocks();

      // Act
      component.onOptionChanged({ fullName: 'columns[0].visible' } as DxDataGridTypes.OptionChangedEvent);
      tick(300);

      // Assert � productName, domain (visible), size (grouped); category and partType excluded
      expect(bomDataSourceServiceMock.setBomGroupColumns).toHaveBeenCalledWith(['productName', 'domain', 'size']);
    }));

    it('should skip columns with dataFields not in BOM_GROUPABLE_DX_FIELDS', fakeAsync(() => {
      // Arrange � a non-BOM column (e.g. length) is visible
      const gridInstance = createGridInstance();
      gridInstance.columnCount.mockReturnValue(2);
      gridInstance.columnOption.mockImplementation((i: number, prop: string) => {
        const cols = [
          { dataField: 'length', visible: true, groupIndex: -1 },
          { dataField: 'domain', visible: true, groupIndex: -1 },
        ];
        const col = cols[i];
        if (prop === 'dataField') return col?.dataField;
        if (prop === 'visible') return col?.visible;
        if (prop === 'groupIndex') return col?.groupIndex;
        return undefined;
      });
      component.dataGrid = { instance: gridInstance } as any;
      jest.clearAllMocks();

      // Act
      component.onOptionChanged({ fullName: 'columns[0].visible' } as DxDataGridTypes.OptionChangedEvent);
      tick(300);

      // Assert � only domain (BOM-groupable); length is filtered out
      expect(bomDataSourceServiceMock.setBomGroupColumns).toHaveBeenCalledWith(['domain']);
    }));

    it('should do nothing when dataGrid instance is not available', fakeAsync(() => {
      // Arrange � no dataGrid
      jest.clearAllMocks();

      // Act
      component.onOptionChanged({ fullName: 'columns[0].visible' } as DxDataGridTypes.OptionChangedEvent);
      tick(300);

      // Assert � service not called (guard in syncBomGroupFieldsWithGrid)
      expect(bomDataSourceServiceMock.setBomGroupColumns).not.toHaveBeenCalled();
    }));
  });

  describe('onCellPrepared', () => {
    it('should set cursor to default when rowType is header, column exists, and allowSorting is false', () => {
      // Arrange
      const cellElement = document.createElement('th');
      const event = { rowType: 'header', column: { allowSorting: false }, cellElement };

      // Act
      component.onCellPrepared(event);

      // Assert
      expect(cellElement.style.cursor).toBe('default');
    });

    it('should not modify cursor when rowType is not header', () => {
      // Arrange
      const cellElement = document.createElement('td');
      const event = { rowType: 'data', column: { allowSorting: false }, cellElement };

      // Act
      component.onCellPrepared(event);

      // Assert
      expect(cellElement.style.cursor).toBe('');
    });

    it('should not modify cursor when column is null', () => {
      // Arrange
      const cellElement = document.createElement('th');
      const event = { rowType: 'header', column: null, cellElement };

      // Act
      component.onCellPrepared(event);

      // Assert
      expect(cellElement.style.cursor).toBe('');
    });

    it('should not modify cursor when allowSorting is true', () => {
      // Arrange
      const cellElement = document.createElement('th');
      const event = { rowType: 'header', column: { allowSorting: true }, cellElement };

      // Act
      component.onCellPrepared(event);

      // Assert
      expect(cellElement.style.cursor).toBe('');
    });

    it('should not modify cursor when allowSorting is undefined', () => {
      // Arrange
      const cellElement = document.createElement('th');
      const event = { rowType: 'header', column: {}, cellElement };

      // Act
      component.onCellPrepared(event);

      // Assert
      expect(cellElement.style.cursor).toBe('');
    });

    it('should not throw when cellElement is null', () => {
      // Arrange
      const event = { rowType: 'header', column: { allowSorting: false }, cellElement: null };

      // Act & Assert
      expect(() => component.onCellPrepared(event)).not.toThrow();
    });
  });

  describe('destroy cleanup', () => {
    it('should cancel a pending timeout on destroy', fakeAsync(() => {
      const gridInstance = createGridInstance();
      component.dataGrid = { instance: gridInstance } as any;
      component.toggleColumnChooser(); // schedules internal timeout

      fixture.destroy();

      tick(200); // timeout should have been cleared � no errors
    }));

    it('should invoke the stored unlisten fn on destroy', () => {
      const unlistenFn = jest.fn();
      (component as any).closeButtonUnlistenFn = unlistenFn;

      fixture.destroy();

      expect(unlistenFn).toHaveBeenCalledTimes(1);
    });
  });
});
