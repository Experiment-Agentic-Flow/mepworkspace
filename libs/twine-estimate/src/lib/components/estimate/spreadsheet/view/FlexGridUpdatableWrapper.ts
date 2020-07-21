
import { ViewColumnInfo } from './ViewInfo'
import { DataType } from '../field/DataType'
import { ViewState } from "./ViewState";
import { ViewRec, ViewRecGroupType } from "./ViewRec";
import { ViewRow, ViewGroupRow } from "./ViewRow";
import { ColumnInfo } from '../field/ColumnInfo';
import { Key  } from '@grapecity/wijmo'
import { FormatItemEventArgs, CellEditEndingEventArgs , CellRangeEventArgs, CellRange, Column as WijmoColumn, FlexGrid, Row as WijmoRow, CellType, GridPanel } from '@grapecity/wijmo.grid'
import { TwineException } from "../services/TwineException";
import { StopWatch } from './StopWatch';
import "../common/wijmo/flexgrid/FlexGridExtensions";
import  {AutoSizeMode}  from '@grapecity/wijmo.grid';

export class FlexGridUpdatableWrapper { // OTM implements UpdatableGrid {

    private _wijmoColumns: WijmoColumn[] = [];
    private _columns: ColumnInfo[] = [];
    private _numberOfPaddingRows = 100;
    public includeEmptyBottomRow = true;
    private lastActiveEditorValue: string;

    constructor(
        private _flexGrid: FlexGrid,
        private _viewState: ViewState) {

        // allowing a undefined _flexGrid so we can run certain tests that don't need the _flexGrid to exist
        if (_flexGrid) {
        
            _flexGrid.autoSizeMode = AutoSizeMode.Cells;
            
            _flexGrid.draggedColumn.addHandler((s: FlexGrid, e: CellRangeEventArgs) => {
                this.reloadColumnsFromGrid();
                //this._viewState.getViewInfo().gridColumnsWereReordered(this.columns);
                this._viewState.viewStateColumns.reorderColumns(this.columns);
            })
        
            _flexGrid.resizedColumn.addHandler(
                (s: FlexGrid, e: CellRangeEventArgs) => {
                    this.reloadColumnsFromGrid();
                    //this._viewState.getViewInfo().gridColumnsWereResized([this._flexGrid.columns[e.col]]);
                    this._viewState.viewStateColumns.resizeColumns([this.columns[e.col]]);
                    s.autoSizeRows(0, s.rows.length, false);
                  });
                  
            _flexGrid.selectionChanging.addHandler(
                (s: FlexGrid, e: CellRangeEventArgs) => {
                    let rowIndex = e.row;
                    let row = s.rows[rowIndex];
                    if (row && ViewRow.isPaddingRow(row))
                        e.cancel = true;
                });
          
            _flexGrid.formatItem.addHandler(
                (s: FlexGrid, e: FormatItemEventArgs) => {
                    this.itemFormatter(this._viewState, e.panel, e.row, e.col, e.cell);
                });

            _flexGrid.cellEditEnding.addHandler(
                (s: FlexGrid, e: CellEditEndingEventArgs) => {
                    if (!e.cancel) {
                        this.lastActiveEditorValue = _flexGrid.activeEditor.value;

                        const column = this._columns[e.col];
                        const viewRec = s.rows[e.row].dataItem as ViewRec;

                        let cancel = this._viewState.viewStateCellEdit.cellEditEnding(this.lastActiveEditorValue, viewRec, column);
                        if (cancel)
                            e.stayInEditMode = true;  // TODO: figure out how to indicate error to user
                    }
                });
        
            _flexGrid.cellEditEnded.addHandler(
                (s: FlexGrid, e: CellRangeEventArgs) => {
                    if (!e.cancel) {
                        const column = this._columns[e.col];
                        const viewRec = s.rows[e.row].dataItem as ViewRec;

                        this._viewState.viewStateCellEdit.cellEditEnded(this.lastActiveEditorValue, viewRec, column);
                        s.autoSizeRow(e.row);
                    }
                });

             _flexGrid.hostElement.addEventListener("keydown", (e) => {
                let column = this._columns[_flexGrid.selection.col];
                if (column != undefined && column.dataType == DataType.Number) {    
                    let key = Number(e.key)
                    if (e.key.length === 1 && e.key !== '.' && isNaN(key) && !e.ctrlKey ||  e.key === '.' ) {
                        e.preventDefault();
                        }
                    }  
                });
                
            _flexGrid.beginningEdit.addHandler(
                (s: FlexGrid, e: CellRangeEventArgs) => {
                    const column = this._columns[e.col];
                    const viewRec = s.rows[e.row].dataItem as ViewRec;
                     
                    // editing allowed?
                    e.cancel = this._viewState.viewStateCellEdit.cellBeginningEdit(viewRec, column);
 
                    if (!e.cancel) {
                        const evt = e.data;
                        // it turns out that Key.Delete is not being sent here, but I am leaving this here in case rework on 
                        // keyboard interactions leads to Key.Delete getting here
                        if (evt && evt.keyCode == Key.Delete) {
                            // TODO: special handling of delete
                            // send empty data (0, "", false) to SetFieldValue
                            let emptyValue = undefined;
                            if (column.dataType == DataType.Number)
                                emptyValue = 0;
                            else if (column.dataType == DataType.Boolean)
                                emptyValue = false;
                            else if (column.dataType == DataType.String)
                                emptyValue = "";
                            
                            this._viewState.setFieldValue(viewRec, column.fieldName, emptyValue);
                            // and don't open editor
                            e.cancel = true;

                        } else {
                            let invokedByKey = evt && evt.keyCode;
                            let invokedByF2OrEnter = invokedByKey && (evt.keyCode == Key.F2 || evt.keyCode == Key.Enter);
                            let textValue = "";
                            let maxWaitMilli = 3000;
                            let intervalMilli = 25;
                            if (invokedByKey && !invokedByF2OrEnter)
                                textValue = String.fromCharCode(evt.keyCode);
                            else
                                textValue = this._viewState.viewStateCellEdit.getGridEditText(viewRec, column, true);
                            
                            // pain in the butt wijmo editor mode, we have to wait for the active edito and load our own data into it.
                            // We keep checking every 25 ms for up to 3 seconds, and if the editor has not come up, so be it  
                            let intervalId = setInterval(() => {
                                if (_flexGrid.activeEditor) {
                                    //getting focus to active editor cell without this so commented it
                                    //_flexGrid.activeEditor.focus();
                                    _flexGrid.activeEditor.style.textAlign = column.align;
                                    _flexGrid.activeEditor.value = textValue;
                                    _flexGrid.activeEditor.selectionEnd = _flexGrid.activeEditor.selectionStart = -1;
                                    clearInterval(intervalId);
                                } else if (maxWaitMilli < 0) {
                                    clearInterval(intervalId);
                                } else {
                                    maxWaitMilli -= intervalMilli;
                                }
                            }, intervalMilli);
                        }
                    }
                });
        }
    }

    get grid() {
        return this._flexGrid;
    }

    get columns(): ColumnInfo[] {
        return this._columns;
    }

    get wijmoColumns(): Array<WijmoColumn> {
        return this._wijmoColumns;
    }

    get numberOfPaddingRows(): number {
        return this._numberOfPaddingRows;
    }

    set numberOfPaddingRows(value: number) {
        this._numberOfPaddingRows = value;
    }

    invalidate(fullUpdate?: boolean): void {
        if (this._flexGrid)
            this._flexGrid.invalidate(fullUpdate);
    }

    isGroupRow(row: ViewRow) {
        return row instanceof ViewGroupRow;
    }

    // this does not include dummy rows
    get rowCount(): number {
        let count = 0;
        this._flexGrid.rows.forEach(row => {
            if (!ViewRow.isDummyRow(row))
                ++count;
        });

        return count;
    }

    // this must be called when the grid columns are changed outside of
    // our control (for example, when user uses grids native UI to reorder or resize columns)
    private reloadColumnsFromGrid() {
        let wijmoColumns = new Array<WijmoColumn>();
        if (this._flexGrid)
            this._flexGrid.columns.forEach(c => wijmoColumns.push(c));
        this._wijmoColumns = wijmoColumns;
        let columns = new Array<ColumnInfo>();
        wijmoColumns.forEach(wjColumn => {
            let match = this._columns.firstOrDefault(vc => vc.fieldName == wjColumn.name);
            if (match) {
                match.width = wjColumn.width;
                columns.push(match);
            }
        });

        this._columns = columns;
    }

    private getFlexGridColumns(viewColumns: ColumnInfo[]): WijmoColumn[] {

        const wjColumns = new Array<WijmoColumn>();
        let ix: number;

        for (ix = 0; ix < viewColumns.length; ++ix) {
            const wjColumn = new WijmoColumn();
            const column = viewColumns[ix];
            FlexGridUpdatableWrapper.loadFlexGridColumn(wjColumn, column);

            wjColumns.push(wjColumn);
        }

        return wjColumns;
    }

    // TODO: cleanup
    static loadFlexGridColumn(col: WijmoColumn, infoFrom: ColumnInfo) {
        const nameof = <T>(name: keyof T) => name;
        col.name = infoFrom.fieldName;
        col.header = infoFrom.fieldDisplayName;

        // TODO: handle the notion of % width columns etc.
        // let width = parseFloat(infoFrom.width);
        // if (isNaN(width))
        //     col.width = infoFrom.width;
        // else {
        //     col.width = width;
        // }
        
        col.width = infoFrom.width;

        col.dataType = infoFrom.dataType;
        col.align = infoFrom.align;
        col.format = infoFrom.format;
        col.visible = true;
        if (infoFrom.hidden === true)
            col.visible = false;
        if (infoFrom.visible === false)
            col.visible = false;

        //col.wordWrap = infoFrom.wordWrap;

        col.allowSorting = false;
        col.isReadOnly = infoFrom.readOnly || infoFrom.nonEditable;
    }    

    updateColumns(columns: ColumnInfo[]) {
        this._columns = columns;
        this._wijmoColumns = this.getFlexGridColumns(columns);
        //this.invalidate(false);
    }

    updateRows(rows: Array<WijmoRow>) {

        if (rows && this._flexGrid)  {
            let watch = new StopWatch();
            watch.begin('FGUW.updateRows');
            StopWatch.log(`***Grid had ${this._flexGrid.rows.length} rows`);
            if (this._flexGrid.rows.length) {
                StopWatch.log(`1st row: id=${this._flexGrid.rows[0].dataItem.id}`);
            }
            
            this._flexGrid.rows.beginUpdate();
            this._flexGrid.rows.clear();
            //rows.forEach((row) => { this._flexGrid.rows.push(row); });
            for (let rowIndex = 0; rowIndex < rows.length; ++rowIndex) {
                let row = rows[rowIndex];
                // testing code to make small set of rows
                //if (rowIndex < 10)
                    this._flexGrid.rows.push(row);
            }

            if (this.includeEmptyBottomRow) {
                let row = ViewRow.createEmptyBottomRow();
                this._flexGrid.rows.push(row);

            }

            for (let rowIndex = rows.length; rowIndex < this.numberOfPaddingRows; ++rowIndex) {
                let row = ViewRow.createPaddingRow();
                this._flexGrid.rows.push(row);
            }

            this._flexGrid.rows.endUpdate();
            StopWatch.log(`updated ${rows.length} rows, 1st row height=${this._flexGrid.rows[0].renderHeight}`)
            watch.end();
        }

        //this.invalidate(false);
   }

   removeRowsByIndexes(rowIndexes: number[]) {

        if (rowIndexes && this._flexGrid) {
            rowIndexes = rowIndexes.sort((i1: number, i2: number) => i1 - i2);
            
            this._flexGrid.rows.beginUpdate();
            
            // remove bottom to top, might be faster for wijmo
            for (let ix = rowIndexes.length - 1; ix >= 0; --ix) {
                this._flexGrid.rows.splice(rowIndexes[ix], 1);
            }

            this._flexGrid.rows.endUpdate();
        }

        //this.invalidate(false);
   }

    updateFooterRow(row: WijmoRow) {

        if (row && this._flexGrid) {
            this._flexGrid.columnFooters.rows.beginUpdate();
            this._flexGrid.columnFooters.rows.clear();
            this._flexGrid.columnFooters.rows.push(row);
            this._flexGrid.columnFooters.rows.endUpdate();
        }
    }    

    setFrozenColumns(count: number) {
        if (this._flexGrid)
            this._flexGrid.frozenColumns = count;
    }

    getFrozenColumns(): number {
        return this._flexGrid ? this._flexGrid.frozenColumns : 0;
    }

    isCurrentGridItem(recTypeId: string, id: string): boolean {
        const viewRecCurrent: ViewRec = this.currentItem;
        if (viewRecCurrent) {
            return viewRecCurrent.id === id && this._viewState.getRecTypeId(viewRecCurrent) === recTypeId;
        }

        return false;
    }

    get currentItem(): ViewRec {
        if (!this._flexGrid)
            return undefined;

        return (this._flexGrid.selectedItems == null || this._flexGrid.selectedItems.length === 0)
            ? null
            : this._flexGrid.selectedItems[0];
    }

    set currentItem(value: ViewRec) {
        if (this._flexGrid)
            this._flexGrid.collectionView.currentItem = value;
    }

    getSelectedRows(): WijmoRow [] {
        const rows: WijmoRow[] = [];
        if (!this._flexGrid)
            return rows;
        
        this.grid.selectedRanges.forEach(range => {
            if (range.topRow != range.bottomRow) {
                for (let ix = range.topRow; ix <= range.bottomRow; ix++) {
                    rows.push(this.grid.rows[ix]);  
                }
            } else if (range.columnSpan == this.grid.columns.length) {
                rows.push(this.grid.rows[range.topRow]);
            }
        });
            
        return rows;
    }    

    getSelectedRowIndexes(): number [] {
        return this.getSelectedRows().map(r => r.index);
    }    
    
    getSelectedColumns(): WijmoColumn [] {
        const columns: WijmoColumn[] = [];
        if (!this._flexGrid)
            return columns;
        
        this.grid.selectedRanges.forEach(range => {
            if (range.leftCol != range.rightCol) {
                for (let ix = range.leftCol; ix <= range.rightCol; ix++) {
                    columns.push(this.grid.columns[ix]);  
                }
            // } else if (range.columnSpan == this.grid.columns.length) {
            //     rows.push(this.grid.columns[range.topRow]);
            }
        });
            
        return columns;
    }    

    getSelectedColumnsIndexes(): number [] {
        return this.getSelectedColumns().map(c => c.index);
    }    

    getSelectedCells(): { rowIndex: number, colIndex: number }[] {
        // make sure no rows are selected
        let rowIsSelected = false;
        this._flexGrid.selectedRanges.forEach(range => {
            if (range.leftCol == 0 && range.rightCol == this._flexGrid.columns.length - 1) {
                rowIsSelected = true;
                console.log("getSelectedCells: " + this._flexGrid.columns.length, range, rowIsSelected)
            }
        });
            
        if (rowIsSelected) {
            return undefined;
        }

        let cells: { rowIndex: number, colIndex: number }[] = [];
        this._flexGrid.selectedRanges.forEach(range => {
            let c1 = Math.min(range.col, range.col2);
            let c2 = Math.max(range.col, range.col2);
            let r1 = Math.min(range.row, range.row2);
            let r2 = Math.max(range.row, range.row2);
            let r: number;
            let c: number;

            for (r = r1; r <= r2; r++) {
                for (c = c1; c <= c2; c++) {
                    const column = this.columns[c];
                    if (column.hidden)
                        continue;
                    cells.push({ rowIndex: r, colIndex: c });
                }
            }
        });
           
        return cells;
    }
    
    selectRows(focus: number, sel: number): void {
        const  columnCount = this._flexGrid.columns.length;
        this._flexGrid.select(new CellRange(focus, 0, sel, columnCount-1))            
    }

    //OTM 
    /*
    get selectionManager(): GridSelectionManager {
        return this._selectionManager;
    }
    
    
    private handleSelfSelectionChanged(flexGrid: FlexGrid, e: CellRangeEventArgs) {

        if (!flexGrid.isRangeValid(e.range))
            return;

        // Find the item for the selected row/col.
        const itemAndField = flexGrid.getItemAndField<ViewRec>(e.row, e.col);
        if (itemAndField && this._userManager && itemAndField.item && itemAndField.field) {
            // Update the current user's selection.
            this._userManager.updateSelfSelection({
                row: itemAndField.item.id,
                column: itemAndField.field
            });
        }
    }
    */
    autoSizeColumnHeaders() {
        // Don't use flexGrid.autoSizeColumn(pos) since column will be quite wide; use below, or better yet, wider width (> 40px)
        if (this._flexGrid)
            this._flexGrid.autoSizeRow(0, true);
    }
/*
    private static findElementDescendentByClassName(element: Element, className: string): Element  {
        for (let ix = 0; ix < element.children.length;  ++ix) {
            let child = element.children[ix];
            if (child.className == className)
                return child;

            if (child.children.length) {
                let found = FlexGridUpdatableWrapper.findElementDescendentByClassName(child, className);
                if (found)
                    return found;
            }
        }

        return undefined;
    }
*/

    // only use this to set styles and indents etc.  Don't format the text here

    itemFormatter(viewState: ViewState, panel: GridPanel, rowIndex: number, columnIndex: number, cell: HTMLElement) {
        let cellTypeName = "???";
        let cellBackgroundColorOrig = cell.style.backgroundColor;
        let cellTextColorOrig = cell.style.color;

        cell.style.backgroundColor = "";
        cell.style.color = "";
        cell.style.textIndent = "0px";

        try {
            if (panel.cellType === CellType.Cell) {
                let editRange = panel.grid.editRange;
                let editMode = (editRange &&
                    editRange.row === rowIndex &&
                    editRange.col === columnIndex);

                if (editMode)
                    return;

                let column = columnIndex >= 0 && columnIndex < this.columns.length ? this.columns[columnIndex] : undefined;
                let row = viewState.viewTable.getRowByIndex(rowIndex);

                if (column && row) {
                    let viewRec = row.dataItem;
                    let level = viewState.detailItemLevel;

                    let parentRow = row.parentRow;
                    if (parentRow && !(row instanceof ViewGroupRow)) {
                        if (parentRow instanceof ViewGroupRow) {
                            let groupRow = parentRow as ViewGroupRow;

                            level = groupRow.level + 1;
                        }
                    }

                    if (viewRec && viewRec.hasOwnProperty("level"))
                        level = viewRec["level"];

                    let groupType = ViewRecGroupType.None;
                    if (viewRec && viewRec.hasOwnProperty("groupType"))
                        groupType = viewRec["groupType"];

                    // Find the child cell value host using jquery.
                    //OTM let cellValueElement = $(cell).find(".grid-cellValue");

                    // Sets the text class for the cell based on the parameters.
                    // TODO: This might be more efficient/testable as a binding in the cell template.
                    //toggleClass(cellValueElement[0], ViewUtils.getItemTextClass(groupType, level), true);

                    
                    let classToSearchFor = "cellText"; //grid-cellValue
                    let cellValueElements = cell.getElementsByClassName(classToSearchFor);
                    if (cellValueElements && cellValueElements[0] instanceof HTMLElement) {
                        let elem = cellValueElements[0] as HTMLElement;
                        //let paddingLeft = "" + (level * 20) + "px";
                        let color = "black";
                        let weight = "normal";
                        let textIndent = "0px"
                        
                        if (column.fieldName === viewState.descriptionOrNameFieldName) {
                            textIndent = "" + (level * 20) + "px";
                        }

                        //let bkcolor = "white";
                        // TODO:
                        // these numbers are just an idea for progressive lightening of coler for each level.
                        // but you rapidly run out of lightness.  Find numbers that
                        // work well for a three or four level grouping  does not work so well for a 6 or 7 one. 
                        if (groupType) {
                            let starting = 50
                            //let increment = 10;
                            let increment = 30/viewState.detailItemLevel;
                                
                            let lightness = starting + (level * increment);
                            color = `hsl(240, 75%, ${lightness}%)`;  
                            weight = "bold";
                        }
                            
                        //elem.style.backgroundColor = "";
                        elem.style.color = color
                        elem.style.textIndent = textIndent;
                        elem.style.fontWeight = weight;
                        }

                    let selectionRange = panel.grid.selection;
                    let selectMode = (selectionRange &&
                    selectionRange.row === rowIndex &&
                    selectionRange.col === columnIndex);

/*
                    if (!selectMode) {

                        //if (column.backgroundColor)
                        //    cell.style.backgroundColor = column.backgroundColor;

                        //if (column.textColor)
                        //    cell.style.color = column.textColor;

                        if (viewRec) {

                            let rowBackgroundColor = viewRec.getCellBackgroundColorOverride(cellBackgroundColorOrig, fieldName);
                            if (rowBackgroundColor)
                                cell.style.backgroundColor = rowBackgroundColor;

                            let rowTextColor = viewRec.getCellTextColorOverride(cellTextColorOrig, fieldName);
                            if (rowTextColor)
                                cell.style.color = rowTextColor;
                        }

                        //if (column.hideRightGridline)
                        //    cell.style.borderStyle = "none none solid none";

                    }
*/
                }
            }
            else if (panel.cellType === CellType.ColumnHeader) {
                let column = columnIndex >= 0 && columnIndex < this.columns.length ? this.columns[columnIndex] : undefined;

                cellTypeName = "colHead";

                if (column) {
                    //if (column.hideRightGridlineInColumnHeader) {
                    //    cell.style.borderStyle = "none none solid none";
                    //}

                    //OTM viewState.loadColumnHeaderHiddenColumnStyle(columnIndex, cell.style);
                }

                //this does not get updated every time the selection changes, so this doesn't work here
                //if (this.grid.selection.col == columnIndex)
                    //cell.style.backgroundColor = "green";

            }
            else if (panel.cellType === CellType.RowHeader)
                cellTypeName = "rowHead";
            else if (panel.cellType === CellType.None)
                cellTypeName = "none";
            else if (panel.cellType === CellType.TopLeft)
                cellTypeName = "topLeft";
            else if (panel.cellType === CellType.BottomLeft)
                cellTypeName = "bottomLeft";
        } catch (error) {
            TwineException.logException(error);
        }
    }


}
