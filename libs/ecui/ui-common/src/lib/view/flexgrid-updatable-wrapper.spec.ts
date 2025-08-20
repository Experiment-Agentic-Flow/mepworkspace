import { ViewColumn } from '../view/view-column';
import { FlexGridUpdatableWrapper } from "./flexgrid-updatable-wrapper";
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { ViewState } from './view-state';
import { ViewColumnInfo } from "./view-info";
import { TestBed } from '@angular/core/testing';
import { ViewRow } from './view-row';
import {
    HitTestInfo,
    CellType,
    CellRange,
    CellRangeEventArgs,
    FormatItemEventArgs,
    FlexGrid
  } from '@mescius/wijmo.grid';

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
    public rows = {
      beginUpdate: () => {},
      endUpdate: () => {},
      clear: () => {},
      push: () => {},
      splice: () => {},
      last: () => ({}),
      forEach: (callback) => {},
      filter: () => [],
      length: 0
    };
  
    public columns = {
      forEach: (callback) => {},
      length: 0
    };
  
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
    it('should be created', () => {
        const viewState = new ViewState();
        const flexGridUpdatableWrapper = new FlexGridUpdatableWrapper(undefined, viewState);

        expect(flexGridUpdatableWrapper).toBeTruthy();
    });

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

        flexGridUpdatableWrapper.updateColumns([]);
        expect(flexGridUpdatableWrapper.columns.length).toBe(0);
        expect(flexGridUpdatableWrapper.wijmoColumns.length).toBe(0);

        flexGridUpdatableWrapper.removeRowsByIndexes(undefined);
        flexGridUpdatableWrapper.updateFooterRow(undefined);
        flexGridUpdatableWrapper.invalidate(true);
        flexGridUpdatableWrapper.updateRows(undefined);

        flexGridUpdatableWrapper.updateColumns([column]);
        expect(flexGridUpdatableWrapper.columns.length).toBe(1);
        expect(flexGridUpdatableWrapper.wijmoColumns.length).toBe(1);

        column.label = undefined;
        FlexGridUpdatableWrapper.loadFlexGridColumn(wjColumn, column);

        column.hidden = true;
        column.visible = false;
        FlexGridUpdatableWrapper.loadFlexGridColumn(wjColumn, column);
    });

    afterAll(() => {
      TestBed.resetTestingModule();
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


    it('should select multiple rows by indexes', () => {
        const viewState = new ViewState();
        
        // Create spies for FlexGrid event handlers
        const mockFlexGrid = {
            columns: { length: 3 },
            rows: { length: 10 },
            selectedRanges: [],
            autoSizeMode: null,
            scrollIntoView: jest.fn(),
            draggedColumn: { addHandler: jest.fn() },
            resizedColumn: { addHandler: jest.fn() },
            selectionChanging: { addHandler: jest.fn() },
            selectionChanged: { addHandler: jest.fn() },
            formatItem: { addHandler: jest.fn() },
            beginningEdit: { addHandler: jest.fn() },
            hostElement: {
            addEventListener: jest.fn()
            }
        } as unknown as FlexGrid;

        const flexGridUpdatableWrapper = new FlexGridUpdatableWrapper(mockFlexGrid, viewState);

        const selectionChangingSpy = jest.spyOn(flexGridUpdatableWrapper, 'selectionChanging');
        
        const rowIndexes = [1, 3, 5];
        flexGridUpdatableWrapper.setSelectionToRowsByIndexes(rowIndexes);
        
        expect(selectionChangingSpy).toHaveBeenCalledTimes(rowIndexes.length);
        expect(mockFlexGrid.selectedRanges.length).toBe(rowIndexes.length);
        
        rowIndexes.forEach((rowIndex, index) => {
            expect(mockFlexGrid.selectedRanges[index].row).toBe(rowIndex);
            expect(mockFlexGrid.selectedRanges[index].col).toBe(0);
            expect(mockFlexGrid.selectedRanges[index].row2).toBe(rowIndex);
            expect(mockFlexGrid.selectedRanges[index].col2).toBe(mockFlexGrid.columns.length - 1);
        });
        
        expect(mockFlexGrid.scrollIntoView).toHaveBeenCalledWith(rowIndexes[0], 0);
        expect(mockFlexGrid.scrollIntoView).toHaveBeenCalledWith(-1, 0);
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

    describe('setSelectionToColumn/Range',()=> {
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

        it('should setSelectionToColumn', () => {
            flexGridUpdatableWrapper.currentSelection = undefined;
            flexGridUpdatableWrapper.setSelectionToColumn(3, false);
            expect(flexGridUpdatableWrapper.currentSelection).toBeDefined();
            expect(flexGridUpdatableWrapper.currentSelection.ranges.length).toBe(1);
            expect(flexGridUpdatableWrapper.currentSelection.ranges[0].column1).toBe(3);
        });      
    });
});
