import { FlexGridUpdatableWrapper } from './flexgrid-updatable-wrapper';
import { ViewState } from './view-state';
import { TestBed } from '@angular/core/testing';
import { ViewRow } from './view-row';
import {
  HitTestInfo,
  CellType,
  CellRange,
  CellRangeEventArgs,
  FormatItemEventArgs,
  FlexGrid,
  RowCollection,
  ColumnCollection,
  Column,
} from '@mescius/wijmo.grid';
import { ViewColumn } from './view-column';
import { ColumnInfo, DataType } from '@hcworkspace/ecui/utils-common-model';
import { ViewColumnInfo } from './view-column-info';

class FlexGridMock {
  private __handlers: { [name: string]: (s: any, e: any) => void } = {};
  private __listeners: { [name: string]: (e: any) => void } = {};

  private saveListener(name: string, fn: (e: any) => void) {
    this.__listeners[name] = fn;
  }

  private saveHandler(name: string, fn: (s: any, e: any) => void) {
    this.__handlers[name] = fn;
  }

  public invokeListener(name: string, event: Event) {
    const listener = this.__listeners[name];
    if (listener) {
      listener(event);
    }
  }

  public invokeHandler(name: string, event: Event) {
    const handler = this.__handlers[name];
    if (handler) {
      handler(this, event);
    }
  }

  // Properties
  public rows = [] as RowCollection;
  public columns = [] as ColumnCollection;

  constructor() {
    this.rows = [] as RowCollection;
    this.rows.beginUpdate = function () {};
    this.rows.endUpdate = function () {};

    this.columns = [] as ColumnCollection;
    this.columns.beginUpdate = function () {};
    this.columns.endUpdate = function () {};
  }

  public selectedRanges: CellRange[] = [];
  public selectedItems: any[] = [];
  public collectionView = {
    currentItem: null,
  };

  public autoSizeMode = 0;
  public hostElement = {
    addEventListener: (event: string, handler: (e: any) => void) => {
      this.saveListener(event, handler);
    },
    getBoundingClientRect: () => ({ height: 500 }),
  };
  public activeEditor = null;
  public frozenColumns = 0;
  public columnFooters = {
    rows: {
      beginUpdate: () => {},
      endUpdate: () => {},
      clear: () => {},
      push: () => {},
    },
  };

  // Events with handlers
  public draggedColumn = {
    addHandler: (handler: (s: any, e: CellRangeEventArgs) => void) => {
      this.saveHandler('draggedColumn', handler);
    },
  };

  public resizedColumn = {
    addHandler: (handler: (s: any, e: CellRangeEventArgs) => void) => {
      this.saveHandler('resizedColumn', handler);
    },
  };

  public selectionChanging = {
    addHandler: (handler: (s: any, e: CellRangeEventArgs) => void) => {
      this.saveHandler('selectionChanging', handler);
    },
  };

  public selectionChanged = {
    addHandler: (handler: (s: any, e: CellRangeEventArgs) => void) => {
      this.saveHandler('selectionChanged', handler);
    },
  };

  public formatItem = {
    addHandler: (handler: (s: any, e: FormatItemEventArgs) => void) => {
      this.saveHandler('formatItem', handler);
    },
  };

  public beginningEdit = {
    addHandler: (handler: (s: any, e: CellRangeEventArgs) => void) => {
      this.saveHandler('beginningEdit', handler);
    },
  };

  // Methods
  public invalidate(fullUpdate?: boolean): void {}
  public autoSizeRow(index: number, extra?: boolean): void {}
  public autoSizeColumn(index: number, extra?: boolean): void {}
  public scrollIntoView(row: number, column: number, animate?: boolean): void {}
  public hitTest(pt: any): {
    range: { equals: (range: any) => boolean };
    cellType: CellType;
    row: number;
    col: number;
  } {
    return {
      range: { equals: (range: any) => false },
      cellType: CellType.Cell,
      row: 0,
      col: 0,
    };
  }
}

describe('FlexGridUpdatableWrapper', () => {
  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      const viewState = new ViewState();
      const flexGridUpdatableWrapper = new FlexGridUpdatableWrapper(undefined, viewState);

      expect(flexGridUpdatableWrapper).toBeTruthy();
    });
  });

  describe('general', () => {
    beforeEach(() => {
      jest.resetAllMocks();
    });

    it('should map all column properties from ColumnInfo when loadFlexGridColumn is called', () => {
      const column = new ViewColumnInfo('test', 'Test', DataType.Number, 120, 'right', 'n2', false);
      const wjColumn = new ViewColumn();

      FlexGridUpdatableWrapper.loadFlexGridColumn(wjColumn, column);

      expect(wjColumn.name).toBe(column.fieldName);
      expect(wjColumn.header).toBe('Test');
      expect(wjColumn.dataType).toBe(column.dataType);
      expect(wjColumn.visible).toBe(true);
      expect(wjColumn.width).toBe(120);
      expect(wjColumn.align).toBe('right');
      expect(wjColumn.format).toBe('n2');
      expect(wjColumn.allowSorting).toBe(false);
      expect(wjColumn.isReadOnly).toBe(false);
    });

    it('should hide column when hidden or visible flags are false when loadFlexGridColumn is called', () => {
      const wjColumn = new ViewColumn();
      const column = new ViewColumnInfo('test', 'Test', DataType.Number);

      column.hidden = true;
      FlexGridUpdatableWrapper.loadFlexGridColumn(wjColumn, column);
      expect(wjColumn.visible).toBe(false);

      column.hidden = false;
      column.visible = false;
      FlexGridUpdatableWrapper.loadFlexGridColumn(wjColumn, column);
      expect(wjColumn.visible).toBe(false);
    });

    it('should use fieldDisplayName as header when label is undefined when loadFlexGridColumn is called', () => {
      const wjColumn = new ViewColumn();
      const column = new ViewColumnInfo('test', 'Test', DataType.Number);
      column.label = undefined;

      FlexGridUpdatableWrapper.loadFlexGridColumn(wjColumn, column);

      expect(wjColumn.header).toBe(column.fieldDisplayName);
    });

    it('should return undefined for currentItem and zero for getFrozenColumns when no grid is provided', () => {
      const viewState = new ViewState();
      const wrapper = new FlexGridUpdatableWrapper(undefined, viewState);

      wrapper.currentItem = { id: '1' } as any;
      expect(wrapper.currentItem).toBeUndefined();

      wrapper.setFrozenColumns(1);
      expect(wrapper.getFrozenColumns()).toEqual(0);
    });

    it('should return empty arrays for selection getters and false for isGroupRow when no grid is provided', () => {
      const viewState = new ViewState();
      const wrapper = new FlexGridUpdatableWrapper(undefined, viewState);

      expect(wrapper.isGroupRow(new ViewRow())).toBeFalsy();
      wrapper.autoSizeColumnHeaders();
      expect(wrapper.getSelectedRowIndexes()).toEqual([]);
      expect(wrapper.getSelectedColumns()).toEqual([]);
      expect(wrapper.getSelectedColumnIndexes()).toEqual([]);
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });

  describe('resetNumberOfPaddingRows', () => {
    beforeEach(() => {
      jest.resetAllMocks();
    });

    it('should add padding rows initially and maintain correct count when resetNumberOfPaddingRows is called', () => {
      const viewState = new ViewState();
      const flexGridMock = new FlexGridMock();
      const flexGridUpdatableWrapper = new FlexGridUpdatableWrapper(flexGridMock as unknown as FlexGrid, viewState);

      flexGridUpdatableWrapper.resetNumberOfPaddingRows();
      expect(flexGridUpdatableWrapper.grid.rows.length).toBeGreaterThan(0);

      const rowsLength = flexGridUpdatableWrapper.grid.rows.length;

      flexGridUpdatableWrapper.resetNumberOfPaddingRows();
      expect(flexGridUpdatableWrapper.grid.rows.length).toBe(rowsLength);

      const padrow = flexGridMock.rows[0];
      flexGridMock.rows.push(padrow);
      flexGridUpdatableWrapper.resetNumberOfPaddingRows();
      expect(flexGridUpdatableWrapper.grid.rows.length).toBe(rowsLength);
    });
  });

  describe('setSelectionToRowsByIndexes', () => {
    let viewState: ViewState;
    let flexGridMock: FlexGridMock;
    let flexGridUpdatableWrapper: FlexGridUpdatableWrapper;
    let scrollIntoViewSpy: jest.SpyInstance;
    let viewStateGridSelectionChangedHandlerSpy: jest.SpyInstance;

    beforeEach(() => {
      jest.resetAllMocks();
      viewState = new ViewState();
      flexGridMock = new FlexGridMock();
      flexGridMock.columns.length = 3;
      flexGridMock.rows.length = 10;

      viewStateGridSelectionChangedHandlerSpy = jest.spyOn(viewState, 'gridSelectionChangedHandler');

      flexGridUpdatableWrapper = new FlexGridUpdatableWrapper(flexGridMock as unknown as FlexGrid, viewState);

      scrollIntoViewSpy = jest.spyOn(flexGridMock, 'scrollIntoView');
    });

    it('should scroll to first selected row and notify viewState when multiple non-consecutive rows are selected', () => {
      const rowIndexes = [1, 3, 5, 6, 7];
      flexGridUpdatableWrapper.setSelectionToRowsByIndexes(rowIndexes);

      expect(scrollIntoViewSpy).toHaveBeenCalledWith(rowIndexes[0], 0);
      expect(scrollIntoViewSpy).toHaveBeenCalledWith(-1, 0);
      expect(flexGridMock.selectedRanges.length).toBe(3);
      expect(viewStateGridSelectionChangedHandlerSpy).toHaveBeenCalledWith(flexGridUpdatableWrapper.currentSelection);
      expect(flexGridUpdatableWrapper.currentSelection).not.toBeNull();
    });

    it('should create a single range with matching row when one row index is provided', () => {
      const rowIndexes = [5];
      flexGridUpdatableWrapper.setSelectionToRowsByIndexes(rowIndexes);

      expect(flexGridMock.selectedRanges.length).toBe(1);
      expect(flexGridMock.selectedRanges[0].row).toBe(5);
      expect(flexGridMock.selectedRanges[0].row2).toBe(5);
    });

    it('should merge consecutive row indexes into a single range and notify viewState when setting selection', () => {
      const rowIndexes = [2, 3, 4, 5];
      flexGridUpdatableWrapper.setSelectionToRowsByIndexes(rowIndexes);

      expect(flexGridMock.selectedRanges.length).toBe(1);
      expect(flexGridMock.selectedRanges[0].row).toBe(2);
      expect(flexGridMock.selectedRanges[0].row2).toBe(5);

      expect(flexGridUpdatableWrapper.currentSelection).not.toBeNull();
      expect(viewStateGridSelectionChangedHandlerSpy).toHaveBeenCalledWith(flexGridUpdatableWrapper.currentSelection);
    });

    it('should create separate ranges for non-consecutive row indexes when setting selection', () => {
      const rowIndexes = [1, 2, 3, 5];
      flexGridUpdatableWrapper.setSelectionToRowsByIndexes(rowIndexes);

      expect(flexGridMock.selectedRanges.length).toBe(2);
      expect(flexGridMock.selectedRanges[0].row).toBe(1);
      expect(flexGridMock.selectedRanges[0].row2).toBe(3);
      expect(flexGridMock.selectedRanges[1].row).toBe(5);
      expect(flexGridMock.selectedRanges[1].row2).toBe(5);
    });

    it('should result in no selection when empty array is provided to setSelectionToRowsByIndexes', () => {
      flexGridUpdatableWrapper.setSelectionToRowsByIndexes([]);

      expect(flexGridMock.selectedRanges.length).toBe(0);
    });

    it('should result in no selection when null or undefined is provided to setSelectionToRowsByIndexes', () => {
      flexGridUpdatableWrapper.setSelectionToRowsByIndexes(null);
      expect(flexGridMock.selectedRanges.length).toBe(0);

      flexGridUpdatableWrapper.setSelectionToRowsByIndexes(undefined);
      expect(flexGridMock.selectedRanges.length).toBe(0);
    });
  });

  describe('contextMenuHitTest', () => {
    let viewState: ViewState;
    let flexGridMock: FlexGridMock;
    let hitTest: HitTestInfo;

    beforeEach(() => {
      jest.resetAllMocks();
      viewState = new ViewState();
      flexGridMock = new FlexGridMock();
      hitTest = {} as HitTestInfo;
      jest.spyOn(flexGridMock, 'hitTest').mockReturnValue(hitTest as any);
      new FlexGridUpdatableWrapper(flexGridMock as unknown as FlexGrid, viewState);
      flexGridMock.rows = [
        { index: 0, dataItem: {} },
        { index: 1, dataItem: {} },
        { index: 2, dataItem: {} },
        { index: 3, dataItem: {} },
      ] as any;
      flexGridMock.columns = [{ index: 0 }, { index: 1 }, { index: 2 }, { index: 3 }] as any;
    });

    it('should select the right-clicked row when context menu is triggered on a row header not in current selection', () => {
      const hitTest1 = { row: 1, cellType: CellType.RowHeader } as HitTestInfo;
      const hitTest2 = { row: 2, cellType: CellType.RowHeader } as HitTestInfo;
      flexGridMock.selectedRanges = [new CellRange(2, -1, 2, -1)];

      Object.assign(hitTest, hitTest2);
      flexGridMock.invokeListener('contextmenu', {} as MouseEvent);
      expect(flexGridMock.selectedRanges.length).toBe(1);
      expect(flexGridMock.selectedRanges[0]).toEqual(expect.objectContaining({ row: 2, row2: 2 }));

      Object.assign(hitTest, hitTest1);
      flexGridMock.invokeListener('contextmenu', {} as MouseEvent);
      expect(flexGridMock.selectedRanges.length).toBe(1);
      expect(flexGridMock.selectedRanges[0]).toEqual(expect.objectContaining({ row: 1, row2: 1 }));
    });

    it('should select the right-clicked column when context menu is triggered on a column header not in current selection', () => {
      const hitTest1 = { col: 1, cellType: CellType.ColumnHeader } as HitTestInfo;
      const hitTest2 = { col: 2, cellType: CellType.ColumnHeader } as HitTestInfo;
      flexGridMock.selectedRanges = [new CellRange(-1, 2, -1, 2)];

      Object.assign(hitTest, hitTest2);
      flexGridMock.invokeListener('contextmenu', {} as MouseEvent);
      expect(flexGridMock.selectedRanges.length).toBe(1);
      expect(flexGridMock.selectedRanges[0]).toEqual(expect.objectContaining({ col: 2, col2: 2 }));

      Object.assign(hitTest, hitTest1);
      flexGridMock.invokeListener('contextmenu', {} as MouseEvent);
      expect(flexGridMock.selectedRanges.length).toBe(1);
      expect(flexGridMock.selectedRanges[0]).toEqual(expect.objectContaining({ col: 1, col2: 1 }));
    });

    it('should select the right-clicked cell when context menu is triggered on a cell not in current selection', () => {
      const hitTest1 = { row: 1, col: 1, cellType: CellType.Cell } as HitTestInfo;
      const hitTest2 = { row: 2, col: 2, cellType: CellType.Cell } as HitTestInfo;
      flexGridMock.selectedRanges = [new CellRange(2, 2, 2, 2)];

      Object.assign(hitTest, hitTest2);
      flexGridMock.invokeListener('contextmenu', {} as MouseEvent);
      expect(flexGridMock.selectedRanges[0]).toEqual(expect.objectContaining({ row: 2, col: 2, row2: 2, col2: 2 }));

      Object.assign(hitTest, hitTest1);
      flexGridMock.invokeListener('contextmenu', {} as MouseEvent);
      expect(flexGridMock.selectedRanges.length).toBe(1);
      expect(flexGridMock.selectedRanges[0]).toEqual(expect.objectContaining({ row: 1, col: 1, row2: 1, col2: 1 }));
    });
  });

  describe('columnClicked', () => {
    let viewState: ViewState;
    let flexGridMock: FlexGridMock;
    let flexGridUpdatableWrapper: FlexGridUpdatableWrapper;
    let viewStateGridSelectionChangedHandlerSpy: jest.SpyInstance;

    beforeEach(() => {
      jest.resetAllMocks();
      viewState = new ViewState();
      flexGridMock = new FlexGridMock();
      flexGridUpdatableWrapper = new FlexGridUpdatableWrapper(flexGridMock as unknown as FlexGrid, viewState);
      flexGridUpdatableWrapper.lastSelectedColumnIndex = 0;
      viewStateGridSelectionChangedHandlerSpy = jest.spyOn(viewState, 'gridSelectionChangedHandler');
    });

    it('should select the clicked column and update lastSelectedColumnIndex when columnClicked is called without modifiers', () => {
      const scrollIntoViewSpy = jest.spyOn(flexGridMock, 'scrollIntoView');

      flexGridUpdatableWrapper.columnClicked(2, false, false);

      expect(flexGridUpdatableWrapper.lastSelectedColumnIndex).toBe(2);
      expect(scrollIntoViewSpy).toHaveBeenCalled();
      expect(flexGridMock.selectedRanges.length).toBe(1);
      expect(flexGridMock.selectedRanges[0]).toEqual(expect.objectContaining({ col: 2, col2: 2 }));
      expect(viewStateGridSelectionChangedHandlerSpy).toHaveBeenCalledWith(flexGridUpdatableWrapper.currentSelection);
      expect(flexGridUpdatableWrapper.currentSelection).not.toBeNull();
    });

    it('should select a range of columns when columnClicked is called with shift key held', () => {
      const scrollIntoViewSpy = jest.spyOn(flexGridMock, 'scrollIntoView');

      flexGridUpdatableWrapper.columnClicked(0, false, false);
      flexGridUpdatableWrapper.columnClicked(2, true, false);

      expect(scrollIntoViewSpy).toHaveBeenCalled();
      expect(flexGridMock.selectedRanges.length).toBe(1);
      expect(flexGridMock.selectedRanges[0]).toEqual(expect.objectContaining({ col: 0, col2: 2 }));
      expect(viewStateGridSelectionChangedHandlerSpy).toHaveBeenCalledWith(flexGridUpdatableWrapper.currentSelection);
    });
  });

  describe('setSelectionToColumnRange', () => {
    let viewState: ViewState;
    let flexGridMock: FlexGridMock;
    let flexGridUpdatableWrapper: FlexGridUpdatableWrapper;

    beforeEach(() => {
      jest.resetAllMocks();
      viewState = new ViewState();
      flexGridMock = new FlexGridMock();
      flexGridUpdatableWrapper = new FlexGridUpdatableWrapper(flexGridMock as unknown as FlexGrid, viewState);
    });

    it('should create a column range selection and scroll into view when setSelectionToColumnRange is called', () => {
      flexGridUpdatableWrapper.currentSelection = undefined;
      const spyScroll = jest.spyOn(flexGridMock, 'scrollIntoView');
      const viewStateGridSelectionChangedHandlerSpy = jest.spyOn(viewState, 'gridSelectionChangedHandler');

      flexGridUpdatableWrapper.setSelectionToColumnRange(1, 3, false);

      expect(flexGridUpdatableWrapper.currentSelection).toBeDefined();
      expect(flexGridUpdatableWrapper.currentSelection.ranges.length).toBe(1);
      expect(flexGridUpdatableWrapper.currentSelection.ranges[0].column1).toBe(1);
      expect(flexGridUpdatableWrapper.currentSelection.ranges[0].column2).toBe(3);
      expect(viewStateGridSelectionChangedHandlerSpy).toHaveBeenCalledWith(flexGridUpdatableWrapper.currentSelection);
      expect(spyScroll).toHaveBeenCalledTimes(1);

      flexGridUpdatableWrapper.setSelectionToColumnRange(1, 3, true);
      expect(spyScroll).toHaveBeenCalledTimes(3);
    });
  });

  describe('setSelectionToColumn', () => {
    let viewState: ViewState;
    let flexGridMock: FlexGridMock;
    let flexGridUpdatableWrapper: FlexGridUpdatableWrapper;

    beforeEach(() => {
      jest.resetAllMocks();
      viewState = new ViewState();
      flexGridMock = new FlexGridMock();
      flexGridUpdatableWrapper = new FlexGridUpdatableWrapper(flexGridMock as unknown as FlexGrid, viewState);
    });

    it('should create a single-column selection when setSelectionToColumn is called', () => {
      flexGridUpdatableWrapper.currentSelection = undefined;

      flexGridUpdatableWrapper.setSelectionToColumn(3, false);

      expect(flexGridUpdatableWrapper.currentSelection).toBeDefined();
      expect(flexGridUpdatableWrapper.currentSelection.ranges.length).toBe(1);
      expect(flexGridUpdatableWrapper.currentSelection.ranges[0].column1).toBe(3);
    });
  });

  describe('updateColumns', () => {
    let viewState: ViewState;
    let flexGridMock: FlexGridMock;
    let flexGridUpdatableWrapper: FlexGridUpdatableWrapper;

    beforeEach(() => {
      jest.resetAllMocks();
      viewState = new ViewState();
      flexGridMock = new FlexGridMock();
      flexGridUpdatableWrapper = new FlexGridUpdatableWrapper(flexGridMock as unknown as FlexGrid, viewState);

      const wjColDesc = new Column();
      const wjColQty = new Column();
      const wjColUnit = new Column();

      wjColDesc.name = 'desc';
      wjColDesc.header = 'Description';
      wjColDesc.width = 100;
      wjColDesc.align = 'left';

      wjColQty.name = 'qty';
      wjColQty.header = 'Quantity';
      wjColQty.width = 8;
      wjColQty.align = 'right';

      wjColUnit.name = 'unit';
      wjColUnit.header = 'Unit';
      wjColUnit.width = 5;
      wjColUnit.align = 'center';

      flexGridMock.columns.push(wjColDesc);
      flexGridMock.columns.push(wjColQty);
      flexGridMock.columns.push(wjColUnit);
    });

    it('should update column headers, widths, and visibility while preserving grid order when updateColumns is called', () => {
      const spyBU = jest.spyOn(flexGridMock.columns, 'beginUpdate');
      const spyEU = jest.spyOn(flexGridMock.columns, 'endUpdate');
      const columns: ViewColumnInfo[] = [
        new ViewColumnInfo('desc', 'New Description', DataType.String, 200, 'left'),
        new ViewColumnInfo('unit', 'New Unit', DataType.String, 10, 'left'),
        new ViewColumnInfo('qty', 'New Quantity', DataType.Number, 16, 'right'),
      ];

      columns[0].hidden = true;

      flexGridUpdatableWrapper.updateColumns(columns);

      expect(spyBU).toHaveBeenCalledTimes(1);
      expect(spyEU).toHaveBeenCalledTimes(1);

      expect(flexGridMock.columns[0].header).toBe('New Description');
      expect(flexGridMock.columns[1].header).toBe('New Quantity');
      expect(flexGridMock.columns[2].header).toBe('New Unit');

      expect(flexGridMock.columns[0].width).toBe(200);
      expect(flexGridMock.columns[1].width).toBe(16);
      expect(flexGridMock.columns[2].width).toBe(10);

      expect(flexGridMock.columns[2].align).toBe('left');
      expect(flexGridMock.columns[1].align).toBe('right');
      expect(flexGridMock.columns[0].visible).toBe(false);
    });
  });
});
