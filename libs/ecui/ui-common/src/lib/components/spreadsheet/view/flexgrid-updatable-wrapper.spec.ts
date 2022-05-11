import { Column as WijmoColumn } from '@grapecity/wijmo.grid'
import { FlexGridUpdatableWrapper } from "./flexgrid-updatable-wrapper";
import { DataType } from "@hcworkspace/ecui/utils-common";
import { ViewState } from './view-state';
import { ViewColumnInfo } from "./view-info";
import { TestBed } from '@angular/core/testing';
import { ViewRow } from './view-row';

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
        const wjColumn = new WijmoColumn();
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
        expect(flexGridUpdatableWrapper.getSelectedColumnsIndexes()).toEqual([]);
    })
});
