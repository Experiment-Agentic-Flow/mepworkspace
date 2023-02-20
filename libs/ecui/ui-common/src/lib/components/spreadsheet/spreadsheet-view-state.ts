// this is TEMP
/* Uncomment if needed
import { GroupRow as WjGroupRow, Row as WjRow } from '@grapecity/wijmo.grid';
import { FlexGridUpdatableWrapper } from "../../../../../ecui/shared/estimates/feature/src/lib/components/estimate/spreadsheet/view/FlexGridUpdatableWrapper";
import { ColumnInfo } from "@hcworkspace/ecui/utils-common";
import { ViewStateCellEdit } from '../../../../../ecui/shared/estimates/feature/src/lib/components/estimate/spreadsheet/view/ViewStateCellEdit';
import { ViewStateColumns } from '../../../../../ecui/shared/estimates/feature/src/lib/components/estimate/spreadsheet/view/ViewStateColumns';
import { ViewInfo } from '../../../../../ecui/shared/estimates/feature/src/lib/components/estimate/spreadsheet/view/ViewInfo';
import { ViewRec } from '../../../../../ecui/shared/estimates/feature/src/lib/components/estimate/spreadsheet/view/ViewRec';
import { ViewRow, ViewGroupRow } from "../../../../../ecui/shared/estimates/feature/src/lib/components/estimate/spreadsheet/view/ViewRow";
import { ViewTable } from "../../../../../ecui/shared/estimates/feature/src/lib/components/estimate/spreadsheet/view/ViewTable";
import { ViewSelection } from "../../../../../ecui/shared/estimates/feature/src/lib/components/estimate/spreadsheet/view/ViewSelection";
import { InsertColumnManager } from "./insert-column/insert-column.component";
import { ChangeMethod } from '../../../../../ecui/shared/estimates/feature/src/lib/components/estimate/spreadsheet/view/ChangeMethods';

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
*/