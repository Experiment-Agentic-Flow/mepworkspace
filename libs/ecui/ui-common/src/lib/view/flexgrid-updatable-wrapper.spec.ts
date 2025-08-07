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
    FlexGrid
  } from '@mescius/wijmo.grid';
import { FlexGridMock } from './__mocks__/flex-grid.mock';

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

    describe('contextMenuHitTest',()=> {
        const viewState = new ViewState();
        const flexGridUpdatableWrapper = new FlexGridUpdatableWrapper(undefined, viewState);
        it('should hitTest CellType.RowHeader', () => {
            const hitTest1 = { row: 1, cellType: CellType.RowHeader } as HitTestInfo;
            const hitTest2 = { row: 2, cellType: CellType.RowHeader } as HitTestInfo;
            jest.spyOn(flexGridUpdatableWrapper, 'getSelectedRowIndexes').mockReturnValue([2]);
            const spy = jest.spyOn(flexGridUpdatableWrapper, 'setSelectionToRow').mockImplementation(() => { return;} );
            flexGridUpdatableWrapper.contextMenuHitTest(hitTest2);
            expect(spy).toHaveBeenCalledTimes(0);
            flexGridUpdatableWrapper.contextMenuHitTest(hitTest1);
            expect(spy).toHaveBeenCalledWith(hitTest1.row);
        });

        it('should hitTest CellType.ColumnHeader', () => {
            const hitTest1 = { col: 1, cellType: CellType.ColumnHeader } as HitTestInfo;
            const hitTest2 = { col: 2, cellType: CellType.ColumnHeader } as HitTestInfo;
            jest.spyOn(flexGridUpdatableWrapper, 'getSelectedColumnIndexes').mockReturnValue([2]);
            const spy = jest.spyOn(flexGridUpdatableWrapper, 'setSelectionToColumn').mockImplementation(() => { return;} );
            flexGridUpdatableWrapper.contextMenuHitTest(hitTest2);
            expect(spy).toHaveBeenCalledTimes(0);
            flexGridUpdatableWrapper.contextMenuHitTest(hitTest1);
            expect(spy).toHaveBeenCalledWith(hitTest1.col);
        });

        it('should hitTest CellType.Cell', () => {
            const hitTest1 = { row: 1, col: 1, cellType: CellType.Cell } as HitTestInfo;
            const hitTest2 = { row: 2, col: 2, cellType: CellType.Cell } as HitTestInfo;
            jest.spyOn(flexGridUpdatableWrapper, 'getSelectedCells').mockReturnValue([{ rowIndex: 2, colIndex: 2}]);
            const spy = jest.spyOn(flexGridUpdatableWrapper, 'setSelectionToCell').mockImplementation(() => { return; } );
            flexGridUpdatableWrapper.contextMenuHitTest(hitTest2);
            expect(spy).toHaveBeenCalledTimes(0);
            flexGridUpdatableWrapper.contextMenuHitTest(hitTest1);
            expect(spy).toHaveBeenCalledWith(hitTest1.row, hitTest1.col);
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
            
            // Execute the method under test
            flexGridUpdatableWrapper.columnClicked(2, false, false);
            
            // Verify the column was selected and lastSelectedColumnIndex was updated
            expect(flexGridUpdatableWrapper.lastSelectedColumnIndex).toBe(2);
            expect(scrollIntoViewSpy).toHaveBeenCalled();
            expect(flexGridMock.selectedRanges.length).toBe(1);
        });

        it('should shift click', () => {
            // Spy on the FlexGridMock methods
            const scrollIntoViewSpy = jest.spyOn(flexGridMock, 'scrollIntoView');
            
            // Execute the method under test
            flexGridUpdatableWrapper.columnClicked(2, true, false);
            
            // Verify column range was selected
            expect(scrollIntoViewSpy).toHaveBeenCalled();
            expect(flexGridMock.selectedRanges.length).toBe(1);
        });
    });

    describe('setSelectionToColumnRange',()=> {
        const viewState = new ViewState();
        const mockFlexGrid = new FlexGridMock();
        const flexGridUpdatableWrapper = new FlexGridUpdatableWrapper(mockFlexGrid as unknown as FlexGrid, viewState);

        const grid = { selectedRanges: [],  rows: [], scrollIntoView: (row: number, col: string | number, refresh?: boolean) => { return false}} as unknown as FlexGrid;
        jest.spyOn(flexGridUpdatableWrapper, 'grid', 'get').mockReturnValue(grid);

        it('should setSelectionToColumnRange', () => {
            const spy = jest.spyOn(flexGridUpdatableWrapper, 'selectionChanging').mockImplementation(() => {});
            const spyScroll = jest.spyOn(flexGridUpdatableWrapper.grid, 'scrollIntoView');
            flexGridUpdatableWrapper.setSelectionToColumnRange(1, 3, false);
            expect(spy).toHaveBeenCalled();
            expect(spyScroll).toHaveBeenCalledTimes(1);
            expect(flexGridUpdatableWrapper.grid.selectedRanges.length).toBe(1);

            flexGridUpdatableWrapper.setSelectionToColumnRange(1, 3, true);
            expect(spyScroll).toHaveBeenCalledTimes(3);
        });

        it('should setSelectionToColumn', () => {
            const spy = jest.spyOn(flexGridUpdatableWrapper, 'selectionChanging').mockImplementation(() => {});
            flexGridUpdatableWrapper.setSelectionToColumn(3, false);
            expect(spy).toHaveBeenCalled();
            expect(flexGridUpdatableWrapper.grid.selectedRanges.length).toBe(1);
        });      
    });
});
