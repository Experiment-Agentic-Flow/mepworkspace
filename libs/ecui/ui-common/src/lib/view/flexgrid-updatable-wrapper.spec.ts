import { ViewColumn } from '../view/view-column';
import { FlexGridUpdatableWrapper } from "./flexgrid-updatable-wrapper";
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { ViewState } from './view-state';
import { ViewColumnInfo } from "./view-info";
import { TestBed } from '@angular/core/testing';
import { ViewRow } from './view-row';
import { FlexGrid } from '@mescius/wijmo.grid';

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
});
