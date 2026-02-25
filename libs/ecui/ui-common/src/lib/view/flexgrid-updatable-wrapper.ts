import {
  FormatItemEventArgs,
  CellRangeEventArgs,
  CellRange,
  Column as WijmoColumn,
  FlexGrid,
  Row as WijmoRow,
  CellType,
  GridPanel,
  AutoSizeMode,
  HitTestInfo,
} from '@mescius/wijmo.grid';
import * as wjcCore from '@mescius/wijmo';

import { ViewState } from './view-state';
import { ViewRec } from './view-rec';
import { ViewRow, ViewGroupRow, ViewGroupEndRow } from './view-row';
import { ViewColumn } from './view-column';
import { AlignText, ColumnInfo } from '@hcworkspace/ecui/utils-common-model';
import { ViewSelection } from './view-selection';
import { CssStyleOverride } from './view-rec-manager';

export class FlexGridUpdatableWrapper {
  private _wijmoColumns: WijmoColumn[] = [];
  private _columns: ColumnInfo[] = [];
  private itemStyleInitialValues = CssStyleOverride.initialValues();
  private readonly defaultNumberOfPaddingRows = 100;
  // Row height=38px doesn't change w/ zooming but rect.height decreases w/ zooming in
  private readonly minimumRowHeight = 23;
  numberOfPaddingRows = this.defaultNumberOfPaddingRows;
  includeEmptyBottomRow = true;
  lastSelectedColumnIndex: number;

  public currentSelection = new ViewSelection(0, 0);

  constructor(
    private _flexGrid: FlexGrid,
    private _viewState: ViewState
  ) {
    // allowing a undefined _flexGrid so we can run certain tests that don't need the _flexGrid to exist
    if (_flexGrid) {
      _flexGrid.autoSizeMode = AutoSizeMode.Both;

      _flexGrid.draggedColumn.addHandler((s: FlexGrid, e: CellRangeEventArgs) => {
        const postDragColumns = this._flexGrid.columns.map((c => this.loadFromFlexGridColumn(c)));
        this.reloadColumnsFromGrid();
        this._viewState.getViewStateColumns().reorderColumns(postDragColumns);
      });

      _flexGrid.resizedColumn.addHandler((s: FlexGrid, e: CellRangeEventArgs) => {
        this.reloadColumnsFromGrid();
        this._viewState.getViewStateColumns().resizeColumns([this.columns[e.col]], [e.col]);
      });

      _flexGrid.selectionChanging.addHandler((s: FlexGrid, e: CellRangeEventArgs) => {
        const rowIndex = e.row;
        const row = s.rows[rowIndex];
        if (row && ViewRow.isPaddingRow(row)) e.cancel = true;
      });

      _flexGrid.selectionChanged.addHandler((s: FlexGrid, e: CellRangeEventArgs) => {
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
            if (cellElement.clientWidth !== cellElement.scrollWidth) {
              // check if text is hidden or not
              toolTip.show(_flexGrid.hostElement, toolTipContent, cellBounds); // show tooltip if text is overflow/hidden
            }
          }
        }
      });

      _flexGrid.hostElement.addEventListener('contextmenu', (e) => {
        const hitTest = this._flexGrid.hitTest(e);
        this.contextMenuHitTest(hitTest);
      });

      _flexGrid.hostElement.addEventListener('mouseout', (e) => {
        toolTip.hide();
      });

      _flexGrid.formatItem.addHandler((s: FlexGrid, e: FormatItemEventArgs) => {
        const viewRow = this._viewState.viewTable?.getRowByIndex(e.row);
        const columnInfo = this._viewState.columns[e.col];
        const cssStyle = {} as CSSStyleDeclaration;
        Object.assign(cssStyle, this.itemStyleInitialValues);

        this._viewState.updateCssStyleForCell(cssStyle, e.panel.cellType, viewRow, columnInfo);
        Object.assign(e.cell.style, cssStyle);
      });

      _flexGrid.beginningEdit.addHandler((s: FlexGrid, e: CellRangeEventArgs) => {
        //don't edit dummy rows
        e.cancel = true;
        return;
                    //}

                    /* Commented out for above
                    const column = this._columns[e.col];
                    const viewRec = s.rows[e.row].dataItem as ViewRec;

                    //for some reason e.data is now undefined, where it used to be a reference to the dom event object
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

  loadFromFlexGridColumn(infoFrom: WijmoColumn): ColumnInfo {
    let col = {} as ColumnInfo;
    col.fieldName = infoFrom.name;
    col.fieldDisplayName = infoFrom.header;
    col.width = infoFrom.width;
    col.dataType = infoFrom.dataType;
    col.align = infoFrom.align as AlignText;
    col.format = infoFrom.format;
    col.hidden = !infoFrom.visible;

    return col;
  }
    
  static loadFlexGridColumn(col: WijmoColumn, infoFrom: ColumnInfo) {
    col.name = infoFrom.fieldName;
    col.header = infoFrom.label ? infoFrom.label : infoFrom.fieldDisplayName;

    col.width = infoFrom.width;

    col.dataType = infoFrom.dataType;
    col.align = infoFrom.align;
    col.format = infoFrom.format;
    col.visible = true;
    if (infoFrom.hidden === true)
        col.visible = false;
    if (infoFrom.visible === false)
        col.visible = false;

    col.allowSorting = false;
    col.isReadOnly = infoFrom.readOnly || infoFrom.nonEditable;
  }

  private contextMenuHitTest(hitTest: HitTestInfo) {
    if (hitTest.cellType == CellType.RowHeader) {
      if (!this.getSelectedRowIndexes().includes(hitTest.row))
        this.setSelectionToRow(hitTest.row);
    } else if (hitTest.cellType == CellType.ColumnHeader) {
      if (!this.getSelectedColumnIndexes().includes(hitTest.col))
        this.setSelectionToColumn(hitTest.col);
    } else if (hitTest.cellType == CellType.Cell) {
      const cells = this.getSelectedCells();
      if (!cells.some((cell) => cell.rowIndex === hitTest.row && cell.colIndex === hitTest.col))
        this.setSelectionToCell(hitTest.row, hitTest.col);
    }
  }

  get grid() {
    return this._flexGrid;
  }

  set grid(flexGrid: FlexGrid) {
    this._flexGrid = flexGrid;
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
        this._flexGrid.columns.forEach((c) => wijmoColumns.push(c));
    this._wijmoColumns = wijmoColumns;
    const columns = new Array<ColumnInfo>();
    wijmoColumns.forEach((wjColumn) => {
      const match = this._columns.find((vc) => vc.fieldName === wjColumn.name);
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

  columnClicked(columnIndex: number, isShift: boolean, isCtrl: boolean) {
    if (isShift && this.lastSelectedColumnIndex >= 0) {
      this.setSelectionToColumnRange(this.lastSelectedColumnIndex, columnIndex, true);
    } else {
      this.lastSelectedColumnIndex = columnIndex;
      this.setSelectionToColumn(columnIndex, true);
    }
  }

  updateColumns(columns: ColumnInfo[]) {
    this._columns = columns;
    this._wijmoColumns = this.getFlexGridColumns(columns);
  }

  updateRows(rows: Array<WijmoRow>) {
    if (rows && this._flexGrid) {
      this.numberOfPaddingRows = this.calcDynamicRows();

      this._flexGrid.rows.beginUpdate();
      this._flexGrid.rows.clear();
      rows.forEach((row) => this._flexGrid.rows.push(row));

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

  private countPaddingRows(): number {
    const paddingRows = this._flexGrid.rows.filter((x) => {
      const isViewRow = x instanceof ViewRow;
      if (isViewRow) {
        const viewRowtoCheckForPadding = x as ViewRow;
        if (ViewRow.isPaddingRow(viewRowtoCheckForPadding)) {
          return true;
        }
      }
      return false;
    });

    return paddingRows.length;
  }

  resetNumberOfPaddingRows() {
    const oldNum = this.countPaddingRows();
    this.numberOfPaddingRows = this.calcDynamicRows();

    this._flexGrid.rows.beginUpdate();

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

    this._flexGrid.rows.endUpdate();
  }

  resetPaddingRowOnToggleCollapse(row: ViewGroupRow): void {
    const groupRows = this._flexGrid.rows.filter((x) => x instanceof ViewGroupRow);
    if (groupRows.length > 0) {
      if (groupRows.last().dataItem.id === row.dataItem.id) {
        const paddingRows = this._flexGrid.rows.filter((x) => {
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

  getSelectedRows(): ViewRow[] {
    const rows: ViewRow[] = [];
    if (!this._flexGrid)
        return rows;

    this.grid.selectedRanges.forEach((range) => {
      for (let ix = range.topRow; ix <= range.bottomRow; ix++) {
        rows.push(this.grid.rows[ix] as ViewRow);
      }
    });

    return rows;
  }

  getSelectedCellRows(): ViewRow[] {
    const rows: ViewRow[] = [];
    if (!this._flexGrid)
        return rows;

    this.grid.selectedRanges.forEach((range) => {
      for (let ix = range.topRow; ix <= range.bottomRow; ix++) {
        const row = this.grid.rows[ix] as ViewRow;
          if (rows.indexOf(row) < 0)
            rows.push(this.grid.rows[ix] as ViewRow);  
      }
    });

    return rows;
  }

  getSelectedRowIndexes(): number[] {
    return this.getSelectedRows().map((r) => r.index);
  }

  getSelectedColumns(): ViewColumn[] {
    const columns: WijmoColumn[] = [];
    if (!this._flexGrid)
        return columns;

    this._flexGrid.selectedRanges.forEach((range) => {
      for (let ix = range.leftCol; ix <= range.rightCol; ix++) {
        columns.push(this._flexGrid.columns[ix]);
      }
    });

    return columns;
  }

  getSelectedColumnIndexes(): number[] {
    return this.getSelectedColumns().map((c) => c.index);
  }

  getSelectedCells(): { rowIndex: number; colIndex: number }[] {
    // make sure no rows are selected
    let rowIsSelected = false;
    this._flexGrid.selectedRanges.forEach((range) => {
      if (range.leftCol === 0 && range.rightCol === this._flexGrid.columns.length - 1) {
        rowIsSelected = true;
      }
    });

    if (rowIsSelected) {
      return undefined;
    }

    const cells: { rowIndex: number; colIndex: number }[] = [];
    this._flexGrid.selectedRanges.forEach((range) => {
      const c1 = Math.min(range.col, range.col2);
      const c2 = Math.max(range.col, range.col2);
      const r1 = Math.min(range.row, range.row2);
      const r2 = Math.max(range.row, range.row2);
      let r: number;
      let c: number;

      for (r = r1; r <= r2; r++) {
        const row = this.grid.rows[r];
        if (!row || ViewRow.isPaddingRow(row))
          // we will include EmptyBottomRow cells, but not paddingrow cells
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
    const columnCount = this._flexGrid.columns.length;
    // this is the best we can do from the perspective of wijmo
    const range = new CellRange(rowIndex, 0, rowIndex, columnCount - 1);
    this.selectionChanging(range);

    if (this._flexGrid) {
      this._flexGrid.selectedRanges = [range];

    if (scrollIntoView)
      this._flexGrid.scrollIntoView(rowIndex, 0);

      this._flexGrid.scrollIntoView(-1, 0);
    }
  }

  public setSelectionToRows(rowIndex: number, rowIndex2: number, scrollIntoView = true): void {
    const columnCount = this._flexGrid.columns.length;
    const range = new CellRange(rowIndex, 0, rowIndex2, columnCount - 1);
    this.selectionChanging(range);

    this._flexGrid.selectedRanges = [range];
    if (scrollIntoView)
      this._flexGrid.scrollIntoView(rowIndex, 0);

    this._flexGrid.scrollIntoView(-1, 0);
  }

  public setSelectionToRowsByIndexes(rowIndexes: number[]): void {
    if (!this._flexGrid || !rowIndexes || rowIndexes.length === 0) {
      return;
    }

    const columnCount = this._flexGrid.columns.length;
    const ranges: CellRange[] = [];
    
    const sortedIndexes = [...rowIndexes].sort((a, b) => a - b);
  
    let rangeStart = sortedIndexes[0];
    let rangeEnd = rangeStart;
    
    // Consolidate adjacent indexes into single ranges
    for (let i = 1; i < sortedIndexes.length; i++) {
      const currentIndex = sortedIndexes[i];
      
      if (currentIndex === rangeEnd + 1) {
        rangeEnd = currentIndex;
      } else {
        // Current index is not adjacent, create range for previous sequence
        const range = new CellRange(rangeStart, 0, rangeEnd, columnCount - 1);
        ranges.push(range);
          
        // Start a new range
        rangeStart = rangeEnd = currentIndex;
      }
    }
    
    // Add the final range
    const range = new CellRange(rangeStart, 0, rangeEnd, columnCount - 1);
    ranges.push(range);

    if (ranges.length > 0) {
      this._flexGrid.selectedRanges = ranges;

      //Manually set the new selection to the view state
      const newSelection = new ViewSelection();
      newSelection.fromWijmoCellRanges(this._flexGrid, ranges);
      this.currentSelection = newSelection;
      this._viewState.gridSelectionChangedHandler(this.currentSelection);
      
      this._flexGrid.scrollIntoView(ranges[0].row, 0);
      this._flexGrid.scrollIntoView(-1, 0);
    }
  }

  public setSelectionToColumn(colIndex: number, scrollIntoView = true): void {
    this.setSelectionToColumnRange(colIndex, colIndex, scrollIntoView);
  }

  public setSelectionToColumnRange(colIndex: number, colIndex2: number, scrollIntoView = true): void {
    const rowCount = this.grid.rows.length;
    // this is the best we can do from the perspective of wijmo
    const range = new CellRange(0, colIndex, rowCount, colIndex2);
    this.selectionChanging(range);

    this._flexGrid.selectedRanges = [range];
    if (scrollIntoView)
      this._flexGrid.scrollIntoView(0, colIndex);

    this._flexGrid.scrollIntoView(0, -1);
  }

  public getActiveRow(): ViewRow {
    return this._flexGrid.rows[this.currentSelection.range.row1] as ViewRow;
  }

  autoSizeColumnHeaders() {
    // Don't use flexGrid.autoSizeColumn(pos) since column will be quite wide; use below, or better yet, wider width (> 40px)
    if (this._flexGrid)
        this._flexGrid.autoSizeRow(0, true);
  }

  // only use this to set styles and indents etc.  Don't format the text here
  itemStyler(
    viewState: /*Spreadsheet*/ ViewState,
    panel: GridPanel,
    rowIndex: number,
    columnIndex: number,
    cell: HTMLElement
  ) {
    Object.keys(this.itemStyleInitialValues).forEach((key) => {
      cell.style[key] = this.itemStyleInitialValues[key];
    });

    if (panel.cellType === CellType.Cell) {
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
        } else if (viewState.itemsHaveLevels) {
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
        if (isGroupRow || isGrandTotal) {
          const starting = 50;
          //let increment = 10;
          const increment = 30 / viewState.getDetailItemLevel();

                    const lightness = starting + (level * increment);
          color = `hsl(240, 75%, ${lightness}%)`;
                    weight = "bold";
        }

        cell.style.color = color;
        cell.style.textIndent = textIndent;
        cell.style.fontWeight = weight;

        if (overrideStyle) {
          Object.keys(overrideStyle).forEach((key) => {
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
      }
    }
  }
}
