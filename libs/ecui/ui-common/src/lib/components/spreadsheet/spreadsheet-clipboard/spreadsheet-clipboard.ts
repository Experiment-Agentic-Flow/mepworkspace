import { Injectable } from '@angular/core';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { DataType, DataTypeUtils } from "@hcworkspace/ecui/utils-common";
import { ColumnInfo } from "@hcworkspace/ecui/utils-common";
import { ViewRecParent } from "../view/view-rec";

// tslint:disable: no-use-before-declare
// tslint:disable: member-ordering
@Injectable({ providedIn: "root" })
export class SpreadsheetClipboard {
  public rowEntries: SpreadsheetClipboardRow[];
  public cellEntries: SpreadsheetClipboardCell[];
  public columnEntries: SpreadsheetClipboardColumn[];
  private _clipboardRawTextEntry: string = "";
  public viewRecParent: ViewRecParent;
  public estimateItems: EstimateItem[];// On Assembly cut, the corresponding rows will be removed from viewstate. need a backup list while pasting
  public changing = false;
  public clipboardAsText: string;
  public isRowCut = false; // this records whether the data on the clipboard was cut rather than copied.  This can be used for dealing with guids on paste
  public browserClipboard: BrowserClipboard;

  constructor() {
    this.rowEntries = undefined;
    this.cellEntries = undefined;
    this.columnEntries = undefined;

    this.browserClipboard = new BrowserClipboard();

    window.addEventListener("focus", () => this.appGotFocus());
    window.addEventListener("blur", () => this.appLostFocus());    

    // when we first create the TWINE clipboard, let's go right out and see if there is anything on the Browser clipboard
    this.readFromBrowserClipboard();    
  }

  private appGotFocus() {
    this.readFromBrowserClipboard();
  }

  private appLostFocus() {
  }

  get clipboardRawTextEntry(): string {
    return this._clipboardRawTextEntry;
  }

  set clipboardRawTextEntry(value: string) {

    this.clear();
    this._clipboardRawTextEntry = value;
  }

  public clear() {
    this.isRowCut = false;
    this.clipboardAsText = "";
    this.rowEntries = undefined;
    this.cellEntries = undefined;
    this.columnEntries = undefined;
    this._clipboardRawTextEntry = "";  
  }

  public getRows(): SpreadsheetClipboardRow[] {
    return this.containsRowData ? this.rowEntries : [];
  }

  public getCells(): SpreadsheetClipboardCell[] {
    return this.containsCellData ? this.cellEntries : [];
  }
 
  public getColumns(): SpreadsheetClipboardColumn[] {
    return this.containsColumnData ? this.columnEntries : [];
  }

  // TODO: switch to a start/end pattern for clipboard mods
  public startClipboardChange() {
    this.clear();
    this.changing = true;
  }

  // TODO: switch to a start/end pattern for clipboard mods
  public endClipboardChange() {
    this.changing = false;
    this.writeToBrowserClipboard();
  }


  public addRow(row: SpreadsheetClipboardRow, asText?: string) {
    if (this.containsCellData || this.containsColumnData || this.containsRawText)
      this.clear();

    if (this.isEmpty) {
      this.rowEntries = [];
    }

    this.rowEntries.push(row);
    if (asText == undefined)
      this.clipboardAsText += this.convertEntityToString(row.entity) + "\n";
    else
      this.clipboardAsText += asText + "\n";
  }

  public addCell(cell: SpreadsheetClipboardCell, asText?: string) {
    if (this.containsRowData || this.containsColumnData || this.containsRawText)
      this.clear();

    if (this.isEmpty) {
      this.cellEntries = [];
    }

    this.cellEntries.push(cell);
    if (this.clipboardAsText !== "")
      this.clipboardAsText += "\t";

    if (asText == undefined)
      this.clipboardAsText += cell.value;
    else
      this.clipboardAsText += asText;    
  }
 
  public addColumn(column: SpreadsheetClipboardColumn, asText?: string) {
    if (this.containsRowData || this.containsColumnData || this.containsRawText)
      this.clear();

    if (this.isEmpty) {
      this.columnEntries = [];
    }

    this.columnEntries.push(column);
    if (this.clipboardAsText !== "")
      this.clipboardAsText += "\t";

    if (asText == undefined)
      this.clipboardAsText += column.columnInfo.label;
    else
      this.clipboardAsText += asText;    
  }

  public get containsRowData(): boolean {
    return this.rowEntries !== undefined && this.rowEntries.length > 0;
  }

  public get containsCellData(): boolean {
    return this.cellEntries !== undefined && this.cellEntries.length > 0;
  }

  public get containsColumnData(): boolean {
    return this.columnEntries !== undefined && this.columnEntries.length > 0;
  }

  public get containsRawText(): boolean {
    return !!this._clipboardRawTextEntry;
  }

  public get isEmpty(): boolean {
    return !(this.containsRowData || this.containsCellData || this.containsColumnData || this.containsRawText);
  }

  static createRowDataEntry(rowIndex: number, dataItem: object): SpreadsheetClipboardRow {
    const entry = new SpreadsheetClipboardRow();

    entry.entity = dataItem;
    entry.rowIndex = rowIndex;
    return entry;
  }

  static createColumnDataEntry(columnIndex: number, columnInfo: ColumnInfo): SpreadsheetClipboardColumn {
    const entry = new SpreadsheetClipboardColumn();

    entry.columnInfo = columnInfo;
    entry.columnIndex = columnIndex;

    return entry;
  }

  static createCellDataEntry(rowIndex: number, columnIndex: number, fieldName: string, dataType: DataType, value: string | number | boolean | Date): SpreadsheetClipboardCell {
    const entry = new SpreadsheetClipboardCell(rowIndex, columnIndex);
    entry.fieldName = fieldName;
    entry.dataType = dataType;
    entry.value =  value;
    entry.objectValue = undefined;

    if (entry.value === undefined)
      entry.value = DataTypeUtils.defaultValueFromDataType(dataType);
      
    return entry;
  }

  public convertEntityToString(entityObject: object): string{
    // this could be differnt, but it is a reasonable default.  But adding row objects also allows you to specify its own string
    const rowsInStringForm = JSON.stringify(entityObject);
    return rowsInStringForm;
  }

  public writeToBrowserClipboard () {
    if ( ! this.browserClipboard.canReadText)
        return;
    if ( ! this.browserClipboard.canWriteText)
        return;

    this.browserClipboard.writeText(this.clipboardAsText).then(() => { 
      // the browser clipboard API does funny things to CR and LF, so read back data and 
      // get what is actually stored on the clipboard
      this.browserClipboard.readText().then((data) => {
        if (data) {
          this.clipboardAsText = data;
        }
      }).catch(e => {
        console.error(e); 
      });
    }).catch(e => {
      console.error(e); 
    });
  }

  public readFromBrowserClipboard(){
    if ( ! this.browserClipboard.canReadText)
        return;
    
    this.browserClipboard.readText().then((data) => {
      if (data) {
        if (this.clipboardAsText != data) {
          this.clipboardRawTextEntry = data;
          this.clipboardAsText = data;
        }
      }
    }).catch(() => { 
      // Uncomment when you need it
      //console.log(e);
    });
  }
}

export class SpreadsheetClipboardCell {
  rowIndex: number;
  columnIndex: number;

  fieldName: string;
  dataType: DataType;

  // For cases where we are displaying data that does not actually match the underlying data, a COPY can store different displayed data and actual data.
  // For example, if we are displaying a string representation of a number (some sort of enum, for example, then) we can place the string 
  // into `displayValue` and the number into `actualValue`.  When we paste, we can decide what is the appropriate thing to paste based on the 
  // destination.  Most of the time these values will be the same.
  //displayValue: string | number | boolean | Date;
  //actualValue: string | number | boolean | Date;
  // Doing simple version for now
  value: string | number | boolean | Date | object;
  
  // For simple cells, `objectValue` will be unassigned.  For things like wbs columns, we want to be able to copy complex state - for example,
  // the full parentage of the cell.  So if the user copies a uniformat 3 code, and pastes it onto another uniformat 3
  // cell, we want to assign that source item's uniformat 3 (and 2 and 1) to the destination item.  We are not just copying
  // string data.
  objectValue: object; 

  constructor(rowIndex : number, columnIndex : number) {
    this.rowIndex = rowIndex;
    this.columnIndex = columnIndex;
  }  
}

export class SpreadsheetClipboardRow {
  rowIndex: number;
  entity: object;
}

// maybe someday support copying a set of grid columns
export class SpreadsheetClipboardColumn {
    columnIndex: number;
    columnInfo: ColumnInfo;
}


// navigator.clipboard.readText isn't found on FireFox IF users don't set dom.events.testing.asyncClipboard to true.
// See https://stackoverflow.com/questions/67440036/navigator-clipboard-readtext-is-not-working-in-js

export class BrowserClipboard { 
    private errorUnsupported = "Not supported by this browser"; // this does not need to be translated
    // NOTE:
    // We have to make the calls to the clipboard in this strange way:
    //    navigator.clipboard["readText"](); 
    // to avoid various problems with browsers that don't support all clipboard methods
    private readonly hasClipboard: boolean;

    constructor() {
      this.hasClipboard = !!navigator.clipboard;
    }

    private canDo(propName: string): boolean {
      return this.hasClipboard && typeof (navigator.clipboard[propName]) === "function"; 
    }

    get canReadText(): boolean { 
        return this.canDo('readText');
    }
    
    get canWriteText(): boolean { 
        return this.canDo('writeText');
    }
    
    get canRead(): boolean { 
        return this.canDo('read');
    }

    get canWrite(): boolean { 
        return this.canDo('write');
    }

    // At the moment we don't actually use this and 'ClipboardItems' is not visible to the compiler for some reason
    /*
    read(): Promise<ClipboardItems> {
        if ( ! this.canRead)
            return Promise.reject(new Error(this.errorUnsupported));

        return navigator.clipboard["read"]();
    }
    */

    readText(): Promise<string> {
        if ( ! this.canReadText)
            return Promise.reject(new Error(this.errorUnsupported));
    
        return navigator.clipboard["readText"]();
    }

    // At the moment we don't actually use this and 'ClipboardItems' is not visible to the compiler for some reason
    /*
    write(data: ClipboardItems): Promise<void> {
        if ( ! this.canWrite)
            return Promise.reject(new Error(this.errorUnsupported));

        return navigator.clipboard["write"](data);
    }
    */

    writeText(data: string): Promise<void> {
        if ( ! this.canWriteText)
            return Promise.reject(new Error(this.errorUnsupported));

        return navigator.clipboard["writeText"](data);
    }
}