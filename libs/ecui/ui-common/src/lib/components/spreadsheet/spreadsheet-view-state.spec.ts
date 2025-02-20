// this is TEMP
import { GroupRow as WjGroupRow, Row as WjRow } from '@mescius/wijmo.grid'
import { ViewState, ViewInfo, ViewStateCellEdit, ViewStateColumns, ViewTable, FlexGridUpdatableWrapper, ViewRow, ViewGroupRow, ViewRec } from '@hcworkspace/ecui/ui-common';
import { ColumnInfo, ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import { InsertColumnManager } from "./insert-column/insert-column.component";
import { ViewSelection } from './view/view-selection';

export class TestViewState /*TestSpreadsheetViewState*/ extends /*Spreadsheet*/ViewState {
    readonly _viewInfo = new ViewInfo("", "empty");
    readonly viewStateCellEdit = new ViewStateCellEdit(this);
    readonly viewStateColumns = new ViewStateColumns(this);
    readonly _viewTable: ViewTable = new ViewTable();
    _grid: FlexGridUpdatableWrapper;
    
    getColumns(): ColumnInfo[] { return this._viewInfo.columns; }
    getViewStateCellEdit(): ViewStateCellEdit { return this.viewStateCellEdit; }
    getViewStateColumns(): ViewStateColumns { return this.viewStateColumns; }
    getInsertColumnManager(): InsertColumnManager { return undefined; }
    getViewInfo(): ViewInfo { return this._viewInfo; }
    getViewTable(): ViewTable { return this._viewTable; }

    initialize(grid: FlexGridUpdatableWrapper): void { this._grid = grid; }
    columnToLeftIsHidden(which: number | ColumnInfo): boolean { return false; }
    columnToRightIsHidden(which: number | ColumnInfo): boolean { return false; }
    getFormattedGridText(row: { dataItem: object }, column: ColumnInfo): string { return "";}
    getRowHeaderText(row: ViewRow | ViewGroupRow | WjGroupRow | WjRow): string { return undefined; }
    getFormattedGridFooterTextWithTrans(row: { dataItem: object }, column: ColumnInfo, translatedString: string): string { return undefined; }
    setFieldValue(dataItem: object, fieldName: string, value: any): any { return undefined; }
    getRecTypeId(dataItem: object): string { return undefined; }
    getDetailItemLevel(): number { return undefined; }
    getDescriptionOrNameFieldName(): string { return undefined; }
    applyUserChange(viewRec: ViewRec, fieldName: string, value: any, method: ChangeMethod, recTypeId?: string): boolean { return false; }
    updateColumns(columns: ColumnInfo[]) {
        if (this._grid)
            this._grid.updateColumns(columns);
    }
    gridSelectionChangedHandler(newSelection: ViewSelection): void { }


    fieldChangeAllowed(dataItem: object, fieldName: string): boolean { return false; }
    getFieldValue(dataItem: object, fieldName: string): any { return undefined; }
    get viewTable(): ViewTable {
        return this._viewTable;
    }
    getSelectedColumnIndexes(): Array<number> { return undefined; }
    columnsChanged(byUser: boolean): void {}
    setFrozenColumnFieldName(sfieldName: string) {}
    getFrozenColumnFieldName(): string { return undefined; }

}

describe(TestViewState.name, () => {
    let subject: TestViewState;

    it('should create', () => {
        subject = new TestViewState();
        expect(subject).toBeDefined();
    })
});
