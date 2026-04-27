import { FlexGridUpdatableWrapper } from "./flexgrid-updatable-wrapper";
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
    Column
  } from '@mescius/wijmo.grid';
import { ViewColumn } from "./view-column";
import { ColumnInfo, DataType } from "@hcworkspace/ecui/utils-common-model";
import { ViewColumnInfo } from "./view-info";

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
      this.rows.beginUpdate = function() {};
      this.rows.endUpdate = function() {};

      this.columns = [] as ColumnCollection;
      this.columns.beginUpdate = function() {};
      this.columns.endUpdate = function() {};
    }
 
    public selectedRanges: CellRange[] = [];
    public selectedItems: any[] = [];
    public collectionView = {
      currentItem: null
    };
  
    public autoSizeMode = 0;
    public hostElement = {
      addEventListener: (event: string, handler: (e: any) => void) => {this.saveListener(event, handler)},
      getBoundingClientRect: () => ({ height: 500 })
    };
    public activeEditor = null;
    public frozenColumns = 0;
    public columnFooters = {
      rows: {
        beginUpdate: () => {},
        endUpdate: () => {},
        clear: () => {},
        push: () => {}
      }
    };
  
    // Events with handlers
    public draggedColumn = {
      addHandler: (handler: (s: any, e: CellRangeEventArgs) => void) => { this.saveHandler("draggedColumn", handler);}
    };
    
    public resizedColumn = {
      addHandler: (handler: (s: any, e: CellRangeEventArgs) => void) => {this.saveHandler("resizedColumn", handler);}
    };
    
    public selectionChanging = {
      addHandler: (handler: (s: any, e: CellRangeEventArgs) => void) => {this.saveHandler("selectionChanging", handler);}
    };
    
    public selectionChanged = {
      addHandler: (handler: (s: any, e: CellRangeEventArgs) => void) => {this.saveHandler("selectionChanged", handler);}
    };
  
    public formatItem = {
      addHandler: (handler: (s: any, e: FormatItemEventArgs) => void) => {this.saveHandler("formatItem", handler);}
    };
  
    public beginningEdit = {
      addHandler: (handler: (s: any, e: CellRangeEventArgs) => void) => {this.saveHandler("beginningEdit", handler);}
    };
  
    // Methods
    public invalidate(fullUpdate?: boolean): void {}
    public autoSizeRow(index: number, extra?: boolean): void {}
    public autoSizeColumn(index: number, extra?: boolean): void {}
    public scrollIntoView(row: number, column: number, animate?: boolean): void {}
    public hitTest(pt: any): { 
      range: { equals: (range: any) => boolean },
      cellType: CellType,
      row: number,
      col: number
    } {
      return {
        range: { equals: (range: any) => false },
        cellType: CellType.Cell,
        row: 0,
        col: 0
      };
    }
  }

describe('FlexGridUpdatableWrapper', () => {

    describe('component creation', () => {
      it('should be created', () => { // COVERAGE_ONLY
          const viewState = new ViewState();
          const flexGridUpdatableWrapper = new FlexGridUpdatableWrapper(undefined, viewState);

          expect(flexGridUpdatableWrapper).toBeTruthy();
      });
    });

    describe('general', () => {
      it('should handle columns', () => {
          const viewState = new ViewState();
          const flexGridUpdatableWrapper = new FlexGridUpdatableWrapper(undefined, viewState);

          const column = new ViewColumnInfo("test", "Test", DataType.Number);
          const wjColumn = new ViewColumn();
          FlexGridUpdatableWrapper.loadFlexGridColumn(wjColumn, column);
          expect(wjColumn.name).toBe(column.fieldName);
          expect(wjColumn.dataType).toBe(column.dataType);

          column.hidden = true;
          column.visible = false;
          column.label = undefined;
          FlexGridUpdatableWrapper.loadFlexGridColumn(wjColumn, column);

          flexGridUpdatableWrapper.currentItem = { id: '1'};
          expect(flexGridUpdatableWrapper.currentItem).toBeUndefined();

          flexGridUpdatableWrapper.setFrozenColumns(1);
          expect(flexGridUpdatableWrapper.getFrozenColumns()).toEqual(0);

          flexGridUpdatableWrapper.removeRowsByIndexes(undefined);
          flexGridUpdatableWrapper.updateFooterRow(undefined);
          flexGridUpdatableWrapper.invalidate(true);
          flexGridUpdatableWrapper.updateRows(undefined);

          column.label = undefined;
          FlexGridUpdatableWrapper.loadFlexGridColumn(wjColumn, column);

          column.hidden = true;
          column.visible = false;
          FlexGridUpdatableWrapper.loadFlexGridColumn(wjColumn, column);
      });

      it('Set and Get parameters',()=>{
          const viewState = new ViewState();
          const flexGridUpdatableWrapper = new FlexGridUpdatableWrapper(undefined, viewState);
          flexGridUpdatableWrapper.numberOfPaddingRows = 3;
          flexGridUpdatableWrapper.setFrozenColumns(4);
          expect(flexGridUpdatableWrapper.getFrozenColumns()).toEqual(0);
          expect(viewState.getColumns()).toBeDefined();
          expect(viewState.getViewTable()).toBeTruthy();

          flexGridUpdatableWrapper.currentItem = { id: '1'};
          expect(flexGridUpdatableWrapper.currentItem).toBeUndefined();

          expect(flexGridUpdatableWrapper.isGroupRow(new ViewRow())).toBeFalsy();

          flexGridUpdatableWrapper.autoSizeColumnHeaders()
          expect(flexGridUpdatableWrapper.getSelectedRowIndexes()).toEqual([]);
          expect(flexGridUpdatableWrapper.getSelectedColumns()).toEqual([]);
          expect(flexGridUpdatableWrapper.getSelectedColumnIndexes()).toEqual([]);
      });
    });

    afterAll(() => {
      TestBed.resetTestingModule();
    });

    describe('resetNumberOfPaddingRows', () => {
      it('should reset the number of padding rows', () => {
          const viewState = new ViewState();
          const flexGridMock = new FlexGridMock();
          const flexGridUpdatableWrapper = new FlexGridUpdatableWrapper(flexGridMock as unknown as FlexGrid, viewState);

          // add padding rows
          flexGridUpdatableWrapper.resetNumberOfPaddingRows();
          expect(flexGridUpdatableWrapper.grid.rows.length).toBeGreaterThan(0);

          const rowsLength = flexGridUpdatableWrapper.grid.rows.length;

          // don't change the number of padding rows
          flexGridUpdatableWrapper.resetNumberOfPaddingRows();
          expect(flexGridUpdatableWrapper.grid.rows.length).toBe(rowsLength);

          // remove excess padding rows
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
            viewState = new ViewState();
            flexGridMock = new FlexGridMock();
            flexGridMock.columns.length = 3;
            flexGridMock.rows.length = 10;
            
            viewStateGridSelectionChangedHandlerSpy = jest.spyOn(viewState, 'gridSelectionChangedHandler');
            
            flexGridUpdatableWrapper = new FlexGridUpdatableWrapper(flexGridMock as unknown as FlexGrid, viewState);
            
            scrollIntoViewSpy = jest.spyOn(flexGridMock, 'scrollIntoView');
        });

        it('should select multiple non-consecutive rows by indexes', () => {
            const rowIndexes = [1, 3, 5, 6, 7];
            flexGridUpdatableWrapper.setSelectionToRowsByIndexes(rowIndexes);
            
            // Should create 3 ranges: [1,1], [3,3], [5,7]
            
            // Should scroll to the first row of the first range
            expect(scrollIntoViewSpy).toHaveBeenCalledWith(rowIndexes[0], 0);
            expect(scrollIntoViewSpy).toHaveBeenCalledWith(-1, 0);
        });

        it('should select a single row', () => {
            const rowIndexes = [5];
            flexGridUpdatableWrapper.setSelectionToRowsByIndexes(rowIndexes);
            
            expect(flexGridMock.selectedRanges.length).toBe(1);
            expect(flexGridMock.selectedRanges[0].row).toBe(5);
            expect(flexGridMock.selectedRanges[0].row2).toBe(5);
        });

        it('should handle consecutive row indexes as a single range', () => {
            const rowIndexes = [2, 3, 4, 5];
            flexGridUpdatableWrapper.setSelectionToRowsByIndexes(rowIndexes);
            
            expect(flexGridMock.selectedRanges.length).toBe(1);
            expect(flexGridMock.selectedRanges[0].row).toBe(2);
            expect(flexGridMock.selectedRanges[0].row2).toBe(5);

            expect(flexGridUpdatableWrapper.currentSelection).not.toBeNull();
            expect(viewStateGridSelectionChangedHandlerSpy).toHaveBeenCalledWith(flexGridUpdatableWrapper.currentSelection);
        });

        it('should handle duplicate row indexes', () => {
            const rowIndexes = [1, 2, 3, 5];
            flexGridUpdatableWrapper.setSelectionToRowsByIndexes(rowIndexes);
            
            // Should create 2 ranges: [1,2,3], [5]
            expect(flexGridMock.selectedRanges.length).toBe(2);
            
            expect(flexGridMock.selectedRanges[0].row).toBe(1);
            expect(flexGridMock.selectedRanges[0].row2).toBe(3);
            
            expect(flexGridMock.selectedRanges[1].row).toBe(5);
            expect(flexGridMock.selectedRanges[1].row2).toBe(5);
        });

        it('should handle empty array input', () => {
            flexGridUpdatableWrapper.setSelectionToRowsByIndexes([]);
            
            expect(flexGridMock.selectedRanges.length).toBe(0);
        });

        it('should handle null or undefined input', () => {
            flexGridUpdatableWrapper.setSelectionToRowsByIndexes(null);
            
            expect(flexGridMock.selectedRanges.length).toBe(0);
            
            flexGridUpdatableWrapper.setSelectionToRowsByIndexes(undefined);
            
            expect(flexGridMock.selectedRanges.length).toBe(0);
        });
    });

    describe('contextMenuHitTest',()=> {
        const viewState = new ViewState();
        const flexGridMock = new FlexGridMock();
        const flexGridUpdatableWrapper = new FlexGridUpdatableWrapper(flexGridMock as unknown as FlexGrid, viewState);

        let hitTest = {} as HitTestInfo;
        jest.spyOn(flexGridMock, "hitTest").mockReturnValue(hitTest);

        beforeEach(() => {
            // Clear previous test state
            jest.clearAllMocks();
            flexGridMock.rows = [{ index: 0, dataItem: {}}, { index: 1, dataItem: {}}, { index: 2, dataItem: {}}, { index: 3, dataItem: {}}] as any;
            flexGridMock.columns = [{ index: 0 }, { index: 1 }, { index: 2 }, { index: 3}] as any;
          });        
        
        it('should hitTest CellType.RowHeader', () => {
            const hitTest1 = { row: 1, cellType: CellType.RowHeader } as HitTestInfo;
            const hitTest2 = { row: 2, cellType: CellType.RowHeader } as HitTestInfo;
            flexGridMock.selectedRanges = [new CellRange(2, -1, 2, -1)];

            Object.assign(hitTest, hitTest2)
            flexGridMock.invokeListener('contextmenu', {} as MouseEvent);
            expect(flexGridMock.selectedRanges.length).toBe(1);
            expect(flexGridMock.selectedRanges[0]).toEqual(expect.objectContaining({ row: 2, row2: 2 }));

            Object.assign(hitTest, hitTest1)
            flexGridMock.invokeListener('contextmenu', {} as MouseEvent);
            expect(flexGridMock.selectedRanges.length).toBe(1);
            expect(flexGridMock.selectedRanges[0]).toEqual(expect.objectContaining({ row: 1, row2: 1 }));
        });

        it('should hitTest CellType.ColumnHeader', () => {
            const hitTest1 = { col: 1, cellType: CellType.ColumnHeader } as HitTestInfo;
            const hitTest2 = { col: 2, cellType: CellType.ColumnHeader } as HitTestInfo;
            flexGridMock.selectedRanges = [new CellRange(-1, 2, -1, 2)];

            Object.assign(hitTest, hitTest2)
            flexGridMock.invokeListener('contextmenu', {} as MouseEvent);
            expect(flexGridMock.selectedRanges.length).toBe(1);
            expect(flexGridMock.selectedRanges[0]).toEqual(expect.objectContaining({col: 2, col2: 2}));

            Object.assign(hitTest, hitTest1)
            flexGridMock.invokeListener('contextmenu', {} as MouseEvent);
            expect(flexGridMock.selectedRanges.length).toBe(1);
            expect(flexGridMock.selectedRanges[0]).toEqual(expect.objectContaining({col: 1, col2: 1}));
        });

        it('should hitTest CellType.Cell', () => {
            const hitTest1 = { row: 1, col: 1, cellType: CellType.Cell } as HitTestInfo;
            const hitTest2 = { row: 2, col: 2, cellType: CellType.Cell } as HitTestInfo;
            flexGridMock.selectedRanges = [new CellRange(2, 2, 2, 2)];

            Object.assign(hitTest, hitTest2)
            flexGridMock.invokeListener('contextmenu', {} as MouseEvent);
            expect(flexGridMock.selectedRanges[0]).toEqual(expect.objectContaining({row:2, col:2, row2: 2, col2: 2}));

            Object.assign(hitTest, hitTest1)
            flexGridMock.invokeListener('contextmenu', {} as MouseEvent);
            expect(flexGridMock.selectedRanges.length).toBe(1);
            expect(flexGridMock.selectedRanges[0]).toEqual(expect.objectContaining({row:1, col:1, row2: 1, col2: 1}));
        });
    });

    describe('columnClicked',()=> {
        const viewState = new ViewState();
        const flexGridMock = new FlexGridMock();
        const flexGridUpdatableWrapper = new FlexGridUpdatableWrapper(flexGridMock as unknown as FlexGrid, viewState);

        beforeEach(() => {
            // Clear previous test state
            jest.clearAllMocks();
            flexGridUpdatableWrapper.lastSelectedColumnIndex = 0;
        });

        it('should click', () => {
            // Spy on the FlexGridMock methods
            const scrollIntoViewSpy = jest.spyOn(flexGridMock, 'scrollIntoView');
            
            // Select a column
            flexGridUpdatableWrapper.columnClicked(2, false, false);
            
            // Verify the column was selected and lastSelectedColumnIndex was updated
            expect(flexGridUpdatableWrapper.lastSelectedColumnIndex).toBe(2);
            expect(scrollIntoViewSpy).toHaveBeenCalled();
            expect(flexGridMock.selectedRanges.length).toBe(1);
            expect(flexGridMock.selectedRanges[0]).toEqual(expect.objectContaining({col:2, col2: 2}));
        });

        it('should shift click', () => {
            // Spy on the FlexGridMock methods
            const scrollIntoViewSpy = jest.spyOn(flexGridMock, 'scrollIntoView');
            
            // Select a column then shift-click to select a range
            flexGridUpdatableWrapper.columnClicked(0, false, false);
            flexGridUpdatableWrapper.columnClicked(2, true, false);
            
            // Verify column range was selected
            expect(scrollIntoViewSpy).toHaveBeenCalled();
            expect(flexGridMock.selectedRanges.length).toBe(1);
            expect(flexGridMock.selectedRanges[0]).toEqual(expect.objectContaining({col:0, col2: 2}));
        });
    });

    describe('setSelectionToColumnRange',()=> {
        const viewState = new ViewState();
        const flexGridMock = new FlexGridMock();
        const flexGridUpdatableWrapper = new FlexGridUpdatableWrapper(flexGridMock as unknown as FlexGrid, viewState);

        beforeEach(() => {
            jest.clearAllMocks();
        });

        it('should setSelectionToColumnRange', () => {
            flexGridUpdatableWrapper.currentSelection = undefined;
            const spyScroll = jest.spyOn(flexGridMock, 'scrollIntoView');
            flexGridUpdatableWrapper.setSelectionToColumnRange(1, 3, false);
            expect(flexGridUpdatableWrapper.currentSelection).toBeDefined();
            expect(flexGridUpdatableWrapper.currentSelection.ranges.length).toBe(1);
            expect(flexGridUpdatableWrapper.currentSelection.ranges[0].column1).toBe(1);
            expect(spyScroll).toHaveBeenCalledTimes(1);

            flexGridUpdatableWrapper.setSelectionToColumnRange(1, 3, true);
            expect(spyScroll).toHaveBeenCalledTimes(3);
        });
    });

    describe('setSelectionToColumn',()=> {
        const viewState = new ViewState();
        const flexGridMock = new FlexGridMock();
        const flexGridUpdatableWrapper = new FlexGridUpdatableWrapper(flexGridMock as unknown as FlexGrid, viewState);

        beforeEach(() => {
            jest.clearAllMocks();
        });

        it('should setSelectionToColumn', () => {
            flexGridUpdatableWrapper.currentSelection = undefined;
            flexGridUpdatableWrapper.setSelectionToColumn(3, false);
            expect(flexGridUpdatableWrapper.currentSelection).toBeDefined();
            expect(flexGridUpdatableWrapper.currentSelection.ranges.length).toBe(1);
            expect(flexGridUpdatableWrapper.currentSelection.ranges[0].column1).toBe(3);
        });      
    });

    describe('updateColumns',()=> {
        const viewState = new ViewState();      
        const flexGridMock = new FlexGridMock();
        const flexGridUpdatableWrapper = new FlexGridUpdatableWrapper(flexGridMock as unknown as FlexGrid, viewState);

        beforeEach(() => {
            jest.clearAllMocks();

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

        it('should updateColumns', () => {
            const spyBU = jest.spyOn(flexGridMock.columns, 'beginUpdate');
            const spyEU = jest.spyOn(flexGridMock.columns, 'endUpdate');
            // not all in expected order
            const columns: ViewColumnInfo[] = [ 
              new ViewColumnInfo('desc', 'New Description', DataType.String, 200, 'left'), 
              new ViewColumnInfo('unit', 'New Unit', DataType.String, 10, 'left'), 
              new ViewColumnInfo('qty', 'New Quantity', DataType.Number, 16, 'right') 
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

            expect(flexGridMock.columns[0].visible).toBe(false);
        });
    });    
});
