// this is TEMP
import { GroupRow as WjGroupRow, Row as WjRow } from '@grapecity/wijmo.grid';
import { FlexGridUpdatableWrapper } from './view/flexgrid-updatable-wrapper';
import { ColumnInfo } from "@hcworkspace/ecui/utils-common";
import { ViewStateCellEdit } from './view/view-state-cell-edit';
import { ViewStateColumns } from './view/view-state-columns';
import { ViewInfo } from './view/view-info';
import { ViewRec } from './view/view-rec';
import { ViewGroupRow, ViewRow } from './view/view-row';
import { ViewSelection } from './view/view-selection';
import { ViewTable } from './view/view-table';
import { InsertColumnManager } from "./insert-column/insert-column.component";
import { ChangeMethod } from '../../../../../utils-common/src';


// The intention is for the ViewState to know nothing about the data being managed.  
// Ideally not even knowing specifics of the Flexgrid, only knowing about an UpdatableGridWrapper.  
// I am not sure what the purpose of this abstract class is, but I am assuming it
// is because the real ViewState did not look abstract enough.  But it is meant to be, 
// but some devs kept slipping estimate-specific code into it, which I am trying to keep out.
// This in no longer bing used, but 
export abstract class SpreadsheetViewState {
    abstract getColumns(): ColumnInfo[];
    abstract getViewStateCellEdit(): ViewStateCellEdit;
    abstract getViewStateColumns(): ViewStateColumns;
    abstract getInsertColumnManager(): InsertColumnManager;
    abstract getViewInfo(): ViewInfo;
    abstract getViewTable(): ViewTable;

    abstract initialize(grid: FlexGridUpdatableWrapper): void;
    abstract columnToLeftIsHidden(which: number | ColumnInfo): boolean;
    abstract columnToRightIsHidden(which: number | ColumnInfo): boolean;
    abstract getFormattedGridText(row: { dataItem: object }, column: ColumnInfo): void;
    abstract getRowHeaderText(row: ViewRow | ViewGroupRow | WjGroupRow | WjRow): string;
    abstract getFormattedGridFooterTextWithTrans(row: { dataItem: object }, column: ColumnInfo, translatedString: string): string;
    abstract setFieldValue(dataItem: object, fieldName: string, value: any): any;
    abstract getRecTypeId(dataItem: object): string;
    abstract getDetailItemLevel(): number;
    abstract getDescriptionOrNameFieldName(): string;
    abstract applyUserChange(viewRec: ViewRec, fieldName: string, value: any, method: ChangeMethod, recTypeId?: string): boolean;
    abstract updateColumns(columns: ColumnInfo[]): void;
    abstract gridSelectionChangedHandler(newSelection: ViewSelection): void;
}