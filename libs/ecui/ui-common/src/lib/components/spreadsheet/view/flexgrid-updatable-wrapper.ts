import { 
    FormatItemEventArgs, CellEditEndingEventArgs , CellRangeEventArgs, CellRange, Column as WijmoColumn, 
    FlexGrid, Row as WijmoRow, CellType, GridPanel, AutoSizeMode
} from '@grapecity/wijmo.grid'
import * as wjcCore from '@grapecity/wijmo';

import { DataType } from "@hcworkspace/ecui/utils-common";
//import { SpreadsheetViewState } from "../../../spreadsheet/SpreadsheetViewState";
import { ViewState } from './view-state';
import { ViewRec, ViewRecGroupType } from "./view-rec";
import { ViewRow, ViewGroupRow, ViewGroupEndRow } from "./view-row";
import { ViewColumn } from "./view-column";
import { ColumnInfo } from "@hcworkspace/ecui/utils-common";
import { ViewSelection } from "./view-selection";
import "../common/wijmo/flexgrid/flexgrid-extensions";
import { CssStyleOverride } from "@hcworkspace/ecui/ui-common";

export class FlexGridUpdatableWrapper { // OTM implements UpdatableGrid {
    private _wijmoColumns: WijmoColumn[] = [];
    private _columns: ColumnInfo[] = [];
    private lastActiveEditorValue: string;
    private itemStyleInitialValues = CssStyleOverride.initialValues();
    private readonly defaultNumberOfPaddingRows = 100;
    // Row height=38px doesn't change w/ zooming but rect.height decreases w/ zooming in
    private readonly minimumRowHeight = 23;
    numberOfPaddingRows = this.defaultNumberOfPaddingRows;
    includeEmptyBottomRow = true;

    public currentSelection = new ViewSelection(0, 0);

    constructor(
        private _flexGrid: FlexGrid,
        private _viewState: /*Spreadsheet*/ViewState) {

        // allowing a undefined _flexGrid so we can run certain tests that don't need the _flexGrid to exist
        if (_flexGrid) {
        
            _flexGrid.autoSizeMode = AutoSizeMode.Both;
            
            _flexGrid.draggedColumn.addHandler((s: FlexGrid, e: CellRangeEventArgs) => {
                this.reloadColumnsFromGrid();
                //this._viewState.getViewInfo().gridColumnsWereReordered(this.columns);
                this._viewState.getViewStateColumns().reorderColumns(this.columns);
            })
        
            _flexGrid.resizedColumn.addHandler(
                (s: FlexGrid, e: CellRangeEventArgs) => {
                    this.reloadColumnsFromGrid();
                    //this._viewState.getViewInfo().gridColumnsWereResized([this._flexGrid.columns[e.col]]);
                    this._viewState.getViewStateColumns().resizeColumns([this.columns[e.col]], [e.col]);
                    //s.autoSizeRows(0, s.rows.length, false);
                });
                  
            _flexGrid.selectionChanging.addHandler(
                (s: FlexGrid, e: CellRangeEventArgs) => {
                    const rowIndex = e.row;
                    const row = s.rows[rowIndex];
                    if (row && ViewRow.isPaddingRow(row))
                        e.cancel = true;
                });
          
            _flexGrid.selectionChanged.addHandler(
                (s: FlexGrid, e: CellRangeEventArgs) => {
                    const newSelection = new ViewSelection();
                    newSelection.fromWijmoCellRanges(s, s.selectedRanges);

                    this.currentSelection = newSelection;
                    this._viewState.gridSelectionChangedHandler(this.currentSelection);
                });
                
            const toolTip = new wjcCore.Tooltip();
            _flexGrid.hostElement.addEventListener('mousemove', (e) => {
                let range = null;
                const hitTest = _flexGrid.hitTest(e);
                if (!hitTest.range.equals(range)) {
                    if (hitTest.cellType === CellType.Cell) {
                        range = hitTest.range;
                        const cellElement = document.elementFromPoint(e.clientX, e.clientY);
                        const cellBounds = _flexGrid.getCellBoundingRect(hitTest.row, hitTest.col);
                        const toolTipContent = wjcCore.escapeHtml(this._viewState.getCellData(range.row, range.col));                    
                        if (cellElement.clientWidth !== cellElement.scrollWidth) { // check if text is hidden or not
                            toolTip.show(_flexGrid.hostElement, toolTipContent, cellBounds); // show tooltip if text is overflow/hidden
                        }
                    }
                }
            });

            _flexGrid.hostElement.addEventListener("contextmenu", (e) => {
                const hitMeta = _flexGrid.hitTest(e);
                if (hitMeta.cellType == CellType.RowHeader) {
                    if ( ! this.getSelectedRowIndexes().includes(hitMeta.row))
                        this.setSelectionToRow(hitMeta.row);
                } else if (hitMeta.cellType == CellType.ColumnHeader) {
                    if (this.grid.selectedRanges.length) {
                        const rowIndex = this.grid.selectedRanges[0].row;
                        //const columnIndex = this.grid.selectedRanges[0].col;
                        const columnIndex = hitMeta.col;
                        this.setSelectionToCell(rowIndex, columnIndex);
                    }  
                  // if ( ! this.getSelectedColumnIndexes().includes(hitMeta.col))
                  //   this.setSelectionToColumn(hitMeta.col);
                } else if (hitMeta.cellType == CellType.Cell) {
                    const cells = this.getSelectedCells();
                    if ( ! cells.any(cell => (cell.rowIndex === hitMeta.row && cell.colIndex === hitMeta.col)))                  
                        this.setSelectionToCell(hitMeta.row,hitMeta.col);
                }
            });
          
            _flexGrid.hostElement.addEventListener('mouseout', (e) => {
                toolTip.hide();
            });

            _flexGrid.formatItem.addHandler(
                (s: FlexGrid, e: FormatItemEventArgs) => {
                  const viewRow = this._viewState.viewTable?.getRowByIndex(e.row);
                  const columnInfo = this._viewState.columns[e.col];                                    
                  const cssStyle = {} as CSSStyleDeclaration;
                  Object.assign(cssStyle, this.itemStyleInitialValues);
         
                  this._viewState.updateCssStyleForCell(cssStyle, e.panel.cellType, viewRow, columnInfo);
                  Object.assign(e.cell.style, cssStyle);
                });

            // _flexGrid.cellEditEnding.addHandler(
            //     (s: FlexGrid, e: CellEditEndingEventArgs) => {
            //         if (!e.cancel && _flexGrid.activeEditor) {
            //             this.lastActiveEditorValue = _flexGrid.activeEditor.value;

            //             const column = this._columns[e.col];
            //             const viewRec = s.rows[e.row].dataItem as ViewRec;

            //             const cancel = this._viewState.getViewStateCellEdit().cellEditEnding(this.lastActiveEditorValue, viewRec, column);
            //             if (cancel)
            //                 e.stayInEditMode = true;  // TODO: figure out how to indicate error to user
            //         }
            //     });
        
            // _flexGrid.cellEditEnded.addHandler(
            //     (s: FlexGrid, e: CellRangeEventArgs) => {
            //         if (!e.cancel) {
            //             const column = this._columns[e.col];
            //             const viewRec = s.rows[e.row].dataItem as ViewRec;

            //             this._viewState.getViewStateCellEdit().cellEditEnded(this.lastActiveEditorValue, viewRec, column);
            //         }
            //     });

            // _flexGrid.hostElement.addEventListener("keydown", (e) => {
            //     const column = this._columns[_flexGrid.selection.col];
            //     if (column !== undefined && column.dataType === DataType.Number) {    
            //         const key = Number(e.key);
            //         console.log("keydown as number", key);
            //         if (e.key.length === 1 && e.key !== '.' && e.key !== '-' && isNaN(key) && !e.ctrlKey) {
            //             e.preventDefault();
            //         }
            //     }
            // });

            _flexGrid.beginningEdit.addHandler(
                (s: FlexGrid, e: CellRangeEventArgs) => {
                    //don't edit dummy rows
                    //if (ViewRow.isDummyRow(_flexGrid.rows[e.row])) {
                        e.cancel = true;
                        return;
                    //}

                    /* Commented out for above
                    const column = this._columns[e.col];
                    const viewRec = s.rows[e.row].dataItem as ViewRec;

                    //for some reason e.data is now undefined, where it used to be a reference to the dom event object
                    // tslint:disable-next-line: deprecation
                    const evt = (e.data || window.event) as KeyboardEvent;

                    //weed out some keys that wijmo does not handle correctly
                    //shift and ctrl still do the correct thing
                    if (evt && evt.code && evt.code !== "F2" &&
                                (
                                //     evt.code == "Enter" || 
                                //     evt.code == "Escape" ||
                                //     (evt.code.startsWith("F") && evt.code != "F2") ||
                                //     evt.code.startsWith("Page") ||
                                //     evt.code == "Insert" ||
                                //     evt.code == "Home" ||
                                //     evt.code == "End" ||
                                //     evt.code == "NumLock" ||
                                //     evt.code == "Backspace" ||
                                //     evt.code == "CapsLock" ||
                                //     evt.code.startsWith("Numpad") ||
                                //     evt.code == "ScrollLock" ||
                                //     evt.code == "Pause" ||
                                //     evt.code.startsWith("Meta") //the "windows" key
                                evt.key.length !== 1 //this weeds out all of the above and more
                                )) {
                        e.cancel = true;
                        return;
                    }

                    const textValue = this._viewState.getViewStateCellEdit().getGridEditText(viewRec, column, true);

                    e.cancel = this._viewState.getViewStateCellEdit().cellBeginningEdit(viewRec, column);

                    if (!e.cancel) {
                        setTimeout(()=>{
                            if (_flexGrid.activeEditor) {

                                //if mouse dblclick or F2
                                if (evt && (!evt.code || evt.code === "Space" || evt.code === "F2")) {
                                    _flexGrid.activeEditor.value = textValue;
                                }

                                _flexGrid.activeEditor.style.textAlign = column.align;
                            }
                        }, 1);
                    }*/
                    /*
                    //for some reason e.data is now undefined, where it used to be a reference to the dom event object
                    if (!e.data)
                        e.data = window.event; //window.event is deprecated. Is there some other way?

                    const column = this._columns[e.col];
                    const viewRec = s.rows[e.row].dataItem as ViewRec;
                     
                    // editing allowed?
                    e.cancel = this._viewState.getViewStateCellEdit().cellBeginningEdit(viewRec, column);
 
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
                                textValue = this._viewState.getViewStateCellEdit().getGridEditText(viewRec, column, true);
                            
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
                    */
                });
        }
    }

    // TODO: cleanup
    static loadFlexGridColumn(col: WijmoColumn, infoFrom: ColumnInfo) {
        col.name = infoFrom.fieldName;
        col.header = infoFrom.label ? infoFrom.label : infoFrom.fieldDisplayName;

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

    get grid() {
        return this._flexGrid;
    }

    get columns(): ColumnInfo[] {
        return this._columns;
    }

    get wijmoColumns(): Array<WijmoColumn> {
        return this._wijmoColumns;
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
            if (ViewRow.isDataItemRow(row))
                ++count;
        });

        return count;
    }

    // this must be called when the grid columns are changed outside of
    // our control (for example, when user uses grids native UI to reorder or resize columns)
    private reloadColumnsFromGrid() {
        const wijmoColumns = new Array<WijmoColumn>();
        if (this._flexGrid)
            this._flexGrid.columns.forEach(c => wijmoColumns.push(c));
        this._wijmoColumns = wijmoColumns;
        const columns = new Array<ColumnInfo>();
        wijmoColumns.forEach(wjColumn => {
            const match = this._columns.firstOrDefault(vc => vc.fieldName === wjColumn.name);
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

    updateColumns(columns: ColumnInfo[]) {
        this._columns = columns;
        this._wijmoColumns = this.getFlexGridColumns(columns);
        //this.invalidate(false);
    }

    updateRows(rows: Array<WijmoRow>) {

        if (rows && this._flexGrid)  {
            this.numberOfPaddingRows = this.calcDynamicRows();

            this._flexGrid.rows.beginUpdate();
            this._flexGrid.rows.clear();
            rows.forEach(row => this._flexGrid.rows.push(row));

            if (this.includeEmptyBottomRow) {
                const row = ViewRow.createEmptyBottomRow();
                this._flexGrid.rows.push(row);
            }

            for (let rowIndex = rows.length; rowIndex < this.numberOfPaddingRows; ++rowIndex) {
                const row = ViewRow.createPaddingRow();
                this._flexGrid.rows.push(row);
            }

            this._flexGrid.rows.endUpdate();
        }

        //this.invalidate(false);
    }

    private calcDynamicRows(): number {
        let num = this.defaultNumberOfPaddingRows;
        if (this._flexGrid.hostElement) {
            const rect = this._flexGrid.hostElement.getBoundingClientRect();
            // Use floor since it'll have slight more (3) rows due to column header and footer rows (taking some space)
            const temp = Math.floor(rect.height / this.minimumRowHeight);
            if (temp > 0) {
                num = temp;
            }
        }
        return num;
    }

    resetNumberOfPaddingRows() {
        const oldNum = this.numberOfPaddingRows;
        this.numberOfPaddingRows = this.calcDynamicRows();
        
        if (oldNum < this.numberOfPaddingRows) {
            for (let i = 0; i < this.numberOfPaddingRows - oldNum; i++) {
                const row = ViewRow.createPaddingRow();
                this._flexGrid.rows.push(row);
            }
        } else if (oldNum > this.numberOfPaddingRows) {
            for (let i = 0; i < oldNum - this.numberOfPaddingRows; i++) {
                const last = this._flexGrid.rows.last();
                if (last instanceof ViewRow) {
                    if (ViewRow.isPaddingRow(last)) {
                        this._flexGrid.rows.pop();
                    }
                }
            }
        }
    }

    resetPaddingRowOnToggleCollapse(row: ViewGroupRow): void {
        const groupRows = this._flexGrid.rows.filter(x => x instanceof ViewGroupRow);
        if (groupRows.length > 0) {
            if (groupRows.last().dataItem.id === row.dataItem.id) {
                const paddingRows = this._flexGrid.rows.filter(x => {
                    const isViewRow = x instanceof ViewRow;
                    if (isViewRow) {
                        const viewRowtoCheckForPadding = x as ViewRow;
                        if (ViewRow.isPaddingRow(viewRowtoCheckForPadding)) {
                            return true;
                        }
                    }
                    return false;
                });

                const originalCountOfRecords = this._flexGrid.rows.length - paddingRows.length;
                const emptyRow = 1;
                if (originalCountOfRecords < this.numberOfPaddingRows) {
                    if (row.isCollapsed) {
                        for (let rowIndex = originalCountOfRecords; rowIndex <= this.numberOfPaddingRows + emptyRow; rowIndex++) {
                            const row = ViewRow.createPaddingRow();
                            this._flexGrid.rows.push(row);
                        }
                    } else {
                        let noOfRowsToDelete = this._flexGrid.rows.length - (this.numberOfPaddingRows + emptyRow);
                        if (noOfRowsToDelete < 0) {
                            noOfRowsToDelete = -noOfRowsToDelete;
                        }
                        for (let rowIndex = 0; rowIndex < noOfRowsToDelete; rowIndex++) {
                            if (this._flexGrid.rows.last() instanceof ViewRow) {
                                if (ViewRow.isPaddingRow(this._flexGrid.rows.last())) {
                                    this._flexGrid.rows.pop();
                                }
                            }
                        }
                    }
                }
            }
        }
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
        let value = false;
        const curr = this.currentItem;
        if (curr) {
            value = curr.id === id && this._viewState.getRecTypeId(curr) === recTypeId;
        }
        return value;
    }

    get currentItem(): ViewRec {
        let vr: ViewRec = undefined;
        if (this._flexGrid && this._flexGrid.selectedItems && this._flexGrid.selectedItems.length) {
            vr = this._flexGrid.selectedItems[0];
        }
        return vr;
    }

    // collectionView is null for UT
    set currentItem(value: ViewRec) {
        if (this._flexGrid)
            this._flexGrid.collectionView.currentItem = value;
    }

    getSelectedRows(): ViewRow [] {
        const rows: ViewRow[] = [];
        if (!this._flexGrid)
            return rows;
        
        this.grid.selectedRanges.forEach(range => {
            if (range.topRow !== range.bottomRow) {
                for (let ix = range.topRow; ix <= range.bottomRow; ix++) {
                       rows.push(this.grid.rows[ix] as ViewRow);  
                }
            } else if (range.columnSpan === this.grid.columns.length) {
                   rows.push(this.grid.rows[range.topRow] as ViewRow);
            }
        });
            
        return rows;
    }    

    getSelectedCellRows(): ViewRow [] {
      const rows: ViewRow[] = [];
      if (!this._flexGrid)
          return rows;
      
      this.grid.selectedRanges.forEach(range => {
        for (let ix = range.topRow; ix <= range.bottomRow; ix++) {
          const row = this.grid.rows[ix] as ViewRow;
          if (rows.indexOf(row) < 0)
            rows.push(this.grid.rows[ix] as ViewRow);  
        }
      });
          
      return rows;
    }    

    getSelectedRowIndexes(): number [] {
        return this.getSelectedRows().map(r => r.index);
    }    
    
    getSelectedColumns(): ViewColumn [] {
        const columns: WijmoColumn[] = [];
        if (!this._flexGrid)
            return columns;
        
        this.grid.selectedRanges.forEach(range => {
            if (range.leftCol !== range.rightCol) {
                for (let ix = range.leftCol; ix <= range.rightCol; ix++) {
                    columns.push(this.grid.columns[ix]);  
                }
            // } else if (range.columnSpan == this.grid.columns.length) {
            //     rows.push(this.grid.columns[range.topRow]);
            }
        });
            
        return columns;
    }    

    getSelectedColumnIndexes(): number [] {
        return this.getSelectedColumns().map(c => c.index);
    }    

    getSelectedCells(): { rowIndex: number, colIndex: number }[] {
        // make sure no rows are selected
        let rowIsSelected = false;
        this._flexGrid.selectedRanges.forEach(range => {
            if (range.leftCol === 0 && range.rightCol === this._flexGrid.columns.length - 1) {
                rowIsSelected = true;
                //console.log("getSelectedCells: " + this._flexGrid.columns.length, range, rowIsSelected)
            }
        });
            
        if (rowIsSelected) {
            return undefined;
        }

        const cells: { rowIndex: number, colIndex: number }[] = [];
        this._flexGrid.selectedRanges.forEach(range => {
            const c1 = Math.min(range.col, range.col2);
            const c2 = Math.max(range.col, range.col2);
            const r1 = Math.min(range.row, range.row2);
            const r2 = Math.max(range.row, range.row2);
            let r: number;
            let c: number;

            for (r = r1; r <= r2; r++) {
                const row = this.grid.rows[r];
                if ( ! row || ViewRow.isPaddingRow(row)) // we will include EmptyBottomRow cells, but not paddingrow cells
                    continue;

                for (c = c1; c <= c2; c++) {
                    const column = this.columns[c];
                    if (!this.columns.length || (column && !column.hidden))
                        cells.push({ rowIndex: r, colIndex: c });
                }
            }
        });
        return cells;
    }
    
    public selectionChanging(range: CellRange) {
      const newSelection = new ViewSelection();
      newSelection.fromWijmoCellRanges(this._flexGrid, [range]);
      this.currentSelection = newSelection;
      this._viewState.gridSelectionChangedHandler(this.currentSelection);
    }

    public setSelectionToCell(rowIndex: number, colIndex: number, scrollIntoView = true) {
      const range = new CellRange(rowIndex, colIndex, rowIndex, colIndex);
      this.selectionChanging(range);
      if (this._flexGrid) {
        this._flexGrid.selectedRanges = [range];
        if (scrollIntoView)
          this._flexGrid.scrollIntoView(rowIndex, colIndex);
        }
    }

    public setSelectionToRow(rowIndex: number, scrollIntoView = true): void {
        const  columnCount = this._flexGrid.columns.length;
        // this is the best we can do from the perspective of wijmo
        const range = new CellRange(rowIndex, 0, rowIndex, columnCount - 1);
        this.selectionChanging(range);

        if (this._flexGrid) {

          this._flexGrid.selectedRanges = [range];
          //this._flexGrid.selection = range;
          if (scrollIntoView)
            this._flexGrid.scrollIntoView(rowIndex, 0);
            
          this._flexGrid.scrollIntoView(-1, 0);
        }
    }


    public setSelectionToRows(rowIndex: number, rowIndex2: number, scrollIntoView = true): void {
        const  columnCount = this._flexGrid.columns.length;
        const range = new CellRange(rowIndex, 0, rowIndex2, columnCount - 1);
        this.selectionChanging(range);

        this._flexGrid.selectedRanges = [range];
        if (scrollIntoView)
          this._flexGrid.scrollIntoView(rowIndex, 0);
          
        this._flexGrid.scrollIntoView(-1, 0);
    }

    public setSelectionToColumn(colIndex: number, scrollIntoView = true): void {
        const  rowCount = this._flexGrid.rows.length;
        // this is the best we can do from the perspective of wijmo
        const range = new CellRange(0, colIndex, rowCount-1, colIndex);
        this.selectionChanging(range);

        this._flexGrid.selectedRanges = [range];
        if (scrollIntoView)
          this._flexGrid.scrollIntoView(0, colIndex);

          this._flexGrid.scrollIntoView(0, -1);
        }

    public getActiveRow(): ViewRow {
        return this._flexGrid.rows[this.currentSelection.range.row1] as ViewRow;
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

    itemStyler(viewState: /*Spreadsheet*/ViewState, panel: GridPanel, rowIndex: number, columnIndex: number, cell: HTMLElement) {
        //let cellTypeName = "???";

        //
        // make sure any property you change on the cell.style in this method is part 
        // of class CssStyleOverride and has an initial value return by CssStyleOverride.initialValues()
        //

        Object.keys(this.itemStyleInitialValues).forEach(key => {
          cell.style[key] = this.itemStyleInitialValues[key];
        });
        
        if (panel.cellType === CellType.Cell) {
            // TODO: Uncomment if editRange is ever defined
            /*const editRange = panel.grid.editRange;
            const editMode = editRange && editRange.row === rowIndex && editRange.col === columnIndex;

            if (editMode) return;*/

            const column = viewState.getColumns()[columnIndex];
            const row = viewState.getViewTable().getRowByIndex(rowIndex);

            if (column && row) {

                const overrideStyle = viewState.getFieldValueTextStyle(row, column.fieldName, column.dataType);

                let detailItemLevel = viewState.getDetailItemLevel();
                let level = detailItemLevel;

                const parentRow = row.parentRow;
                if (parentRow && !(row instanceof ViewGroupRow)) {
                    if (parentRow instanceof ViewGroupRow) {
                        const groupRow = parentRow as ViewGroupRow;

                        level = groupRow.level + 1;
                    }
                } else if (viewState.itemsHaveLevels){
                  if (typeof row.dataItem.level == "number")
                    level = row.dataItem.level;
                }

                const isGroupRow = row instanceof ViewGroupRow || row instanceof ViewGroupEndRow;
                const isGrandTotal = row.dataItem.isGrandTotal;

                // Use hierarchical indentation/color
                if (row instanceof ViewGroupRow) {
                    const groupRow = row as ViewGroupRow;
                    level = groupRow.level;
                }

                let color = "black";
                let weight = "normal";
                let textIndent = "0px"
                
                if (column.fieldName === viewState.getDescriptionOrNameFieldName()) {
                    textIndent = "" + (level * 20) + "px";
                }

                // TODO:
                // these numbers are just an idea for progressive lightening of coler for each level.
                // but you rapidly run out of lightness.  Find numbers that
                // work well for a three or four level grouping  does not work so well for a 6 or 7 one. 
                if (isGroupRow || isGrandTotal) {//groupType) {
                    const starting = 50
                    //let increment = 10;
                    const increment = 30/viewState.getDetailItemLevel();
                        
                    const lightness = starting + (level * increment);
                    color = `hsl(240, 75%, ${lightness}%)`;  
                    weight = "bold";
                }
                    
                cell.style.color = color
                cell.style.textIndent = textIndent;
                cell.style.fontWeight = weight;

                if (overrideStyle) {
                    Object.keys(overrideStyle).forEach(key => {
                      if (overrideStyle[key] != undefined)
                          cell.style[key] = overrideStyle[key];
                    });

                    if (overrideStyle.fontStyle === "italic" && column.align === "right") {
                        if (cell.textContent && cell.textContent.trim()) {
                            // TODO: someone who is good at CSS need sto figure out a way to fix clipping of right-justified italic text
                            // https://stackoverflow.com/questions/26146549/chrome-cuts-off-parts-of-type-on-the-left-firefox-and-ie-display-fine-chrome-b/26147290#26147290
                            // https://stackoverflow.com/questions/38723407/how-to-prevent-a-text-from-overflowing-and-from-being-clipped
                            // https://stackoverflow.com/questions/21460772/right-aligned-italic-text-in-textbox-cut-off

                        }
                    }
                }

                const selectionRange = panel.grid.selection;
                const selectMode = (selectionRange &&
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
        /*else if (panel.cellType === CellType.ColumnHeader) {
            const column = columnIndex >= 0 && columnIndex < this.columns.length ? this.columns[columnIndex] : undefined;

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
            cellTypeName = "bottomLeft";*/
    }
}
