import { Component, OnInit, Input, Output, EventEmitter, OnDestroy, OnChanges, SimpleChanges } from '@angular/core';
import { SortingColumnHeadersLogic } from '../sorting-column-header/sorting-column-header.component';
import { TranslocoService } from '@ngneat/transloco';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { ColumnInfo } from "@hcworkspace/ecui/utils-common";
import { ValueToText } from "@hcworkspace/ecui/utils-common";
import { FormatValue } from "@hcworkspace/ecui/utils-common";
import { DropdownItem } from '../bs-dropdown/base-dropdown/base-dropdown';
import { MoreKeys } from '../more-menu/more-menu.component';
import { FieldUtils } from "@hcworkspace/ecui/utils-common";
import { KeyboardEventKey } from '../common/keyboard';
import { BreadcrumbItem, EmptyStateData, FindState, TextInputComponent, TextInputLogic } from "@hcworkspace/ecui/ui-common";

export enum ButtonTypes {
  None = "None",
  Primary = "Primary", 
  Dropdown = "Dropdown"
}

export class TableValidateInputField {
  testChangedValue: (item: object, fieldName: string, newValue: any) => { errorCode: string, errorArgs: object};
}

export class TableGetRowInfo {
  getFieldValue: (dataItem: object, fieldName: string) => any;
  getToggleInfo: (dataItem: object) => { hideToggle: boolean; disableToggle: boolean; toggleIsOn: boolean; };
  getDragDropInfo: (dataItem: object) => { isRowToDrag: boolean };
  getDisplayInfo: (dataItem: object) => { bkgdColor: string };
  getIconInfo: (dataItem: object) => { iconName: string; iconColor: string; };
}  

@Component({
  selector: 'twineworkspace-table',
  templateUrl: './table.component.html',
  styleUrls: ['./table.component.scss']
})
export class TableComponent implements OnInit {
  public focusOnTextInput = false;
  private _rowCollection: {id: string}[] = [];
  private selectedRow: {id: string};
  public columnInfos: ColumnInfo[];

  @Input() id: string;
  @Input() disabled = false;
  @Input() tableTitle: string;
  @Input() buttonType: ButtonTypes;
  @Input() buttonText: string;
  @Input() isDisableButton = false;
  @Input() primaryButtonHeight = '40px';
  @Input() dropdownButtonHeight = '40px';
  @Input() moreMenuItems: DropdownItem[] = [];
  @Input() moreMenuAsToolbarButtons = false;
  @Input() showRowNumberColumn = false;
  @Input() showDragVertIcon = false;
  @Input() notSortable = false; // if true, this will prevent focusing or sorting of the header
  @Input() notDraggable = false; // if true, this will prevent notDraggable
  // @Input() showRowToggleColumn: boolean;
  // @Input() showRowToggleColumnLast: boolean = false;  
  // @Input() rowToggleColumnName = "";
  // @Input() rowToggleFieldName = "";

  @Input() rowToggleColumnFieldName = "";

  @Input() validateInputField: TableValidateInputField;
  @Input() emptyStateData: EmptyStateData; 
  @Input() fullSize = false;
  @Input() border = false;
  @Input() dropdownWidth: string;
  @Input() getRowInfo: TableGetRowInfo;
  @Input() findState: FindState;
  @Input() breadcrumbItems: BreadcrumbItem[] = [];
  @Input() simulateNextInputControlOnEnter = false;

  initialSortFieldName: string;
  @Input('initialSortFieldName') set setInitialSortFieldName(value: string) {
    this.initialSortFieldName = value;
    if (this.initialSortFieldName)
      this.initializeSortHeader();
  }
  
  @Input('columnInfos') set setColumnInfos(columnInfos: ColumnInfo[]) {
    if (Array.isArray(columnInfos)) {
      this.columnInfos = columnInfos;
      if (this.initialSortFieldName)
        this.initializeSortHeader(true);
      if (this.textInputFieldNames)
        this.initializeTextInputRows();
    }
  }
  @Input('rowCollection') set setRowCollection(rows: {id: string}[]) {
    if (Array.isArray(rows)) {
      this._rowCollection = rows;
      this.columnHeadersLogic.rows = rows;

      if (this.textInputFieldNames)
        this.initializeTextInputRows();
      if (this.initialSortFieldName)
        this.initializeSortHeader();
    }
  }

  @Input('textInputFieldNames') set setTextInputFieldNames(data: string[]) {
    this.textInputFieldNames = data;
      if (this.textInputFieldNames)
        this.initializeTextInputRows();
  }

  @Input('selectedRow') set setSelectedRow(row: {id: string}) {
    this.selectedRow = row;
    if (row) {
        this.scrollSelectedTableRowIntoView(row);
    }
  }

  // Bs button item options
  @Input('addOptions') set setAddOptions(options: ValueToText[]) {
    if (options) {
      this.loadButtonMenu(options);
    }
  }

  @Output() newEntryEvent = new EventEmitter<any>();
  @Output() rowClick = new EventEmitter<{row: {id: string}, textInputFieldName?: string}>();
  @Output() rowDoubleClick = new EventEmitter<{row: {id: string}}>();
  @Output() nonRowClick = new EventEmitter();
  @Output() isRowHasError = new EventEmitter<boolean>();

  // tslint:disable-next-line: no-output-on-prefix
  @Output() onMoreMenuItem = new EventEmitter<{ row: {id: string}, menuItem: string }>();
  // tslint:disable-next-line: no-output-on-prefix
  @Output() onRowOrderChange = new EventEmitter<{ previousIndex: number, currentIndex: number }>();

  @Output() textEditChanged = new EventEmitter<{ row: {id: string}, fieldName: string, newValue: string }>();
  //@Output() findTextChanged = new EventEmitter<string>();
 
  columnHeadersLogic = new SortingColumnHeadersLogic<any>();
  menuItems: DropdownItem[] = [];
  private digitWidth: number;
  public textInputFieldNames: string[];
  //public toolbarHelper: ToolbarHelper;
  public toggleColumnIndex = -1;

  resizable = true;

  constructor(public translation: TranslocoService) {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    const metrics = context.measureText("0");
    this.digitWidth = metrics.width;
  }

  

  ngOnInit() {
    if (this.rowToggleColumnFieldName) {
      this.toggleColumnIndex = this.columnInfos.findIndex(ci => ci.fieldName === this.rowToggleColumnFieldName);
    }
  }

  scrollSelectedTableRowIntoView(row: {id: string}, focus = false) {
    setTimeout(() => {
        const rowElement = "table-row:" + row.id;
        const element = document.getElementById(rowElement);
        if (element) {
          element.scrollIntoView({block: "nearest", inline: "nearest"});
          if (focus) {
            element.focus();
          }
        }
      }, 1);
  }

  toggleClicked(row: {id: string }) {
    if (this.onMoreMenuItem && this.getRowInfo?.getToggleInfo) {
      const info = this.getRowInfo?.getToggleInfo(row);
      if (!(info.hideToggle || info.disableToggle)) {
        const command: string = info.toggleIsOn ? MoreKeys.TurnOff : MoreKeys.TurnOn;
        this.onMoreMenuItem.emit({ row: row, menuItem: command });
      }
    }
  }

  getToggleState(row: {id: string }): boolean {
    if (!this.getRowInfo?.getToggleInfo)
      return false;

    const info = this.getRowInfo.getToggleInfo(row);
    return info && info.toggleIsOn;
  }

  getToggleVisible(row: {id: string }): boolean {
    if (!this.getRowInfo?.getToggleInfo)
      return false;

    const info = this.getRowInfo.getToggleInfo(row);
    return info && !info.hideToggle;
  }

  getMoremenuVisible(row: {id: string }): boolean {
    if (!this.getRowInfo?.getToggleInfo)
      return true;

    const info = this.getRowInfo.getToggleInfo(row);
    return info && !info.hideToggle;
  }

  getToggleDisabled(row: {id: string }): boolean {
    if (!this.getRowInfo?.getToggleInfo)
      return false;

    const info = this.getRowInfo.getToggleInfo(row);
    return info && info.disableToggle;
  }

  get isPrimaryButton(): boolean {
    return this.buttonType === ButtonTypes.Primary;
  }

  get isDropdownButton(): boolean {
    return this.buttonType === ButtonTypes.Dropdown;
  }


  loadButtonMenu(options: ValueToText[]) {
    this.menuItems.clear();

    if (this.isDropdownButton) {
      if (options.length > 0) {
        options.forEach(option => {
          if (option.text !== '') {
            const item = new DropdownItem(option.text);
            item.action = () => {
              const entry = options.firstOrDefault(option => option.text === item.text)
              if (entry)
                this.newEntry(entry.value);
            };

            this.menuItems.push(item);
          }
        });
      }
    }
  }

  get rowNumberColumnWidth(): number {
    const rowCount = this.rowCollection ? this.rowCollection.length : 0;
    const digitCount = rowCount.toString().length;
    const textWidth = Math.ceil(digitCount * this.digitWidth);

    return textWidth + 7;
  }

  get rowNumberColumnWidthPx(): string { return this.rowNumberColumnWidth.toString(); }
  get rowToggleColumnWidthPx(): string { return "13"; }//(Math.max(20, this.rowToggleColumnName.length*this.digitWidth)).toString();}


  get rowCollection(): {id: string }[] {
    return this._rowCollection;
  }

  getFormattedFieldText(dataItem: object, columnInfo: ColumnInfo): string {
    const value = this.getFieldValue(dataItem, columnInfo.fieldName);
    let text = "";
    if (columnInfo.valueToTextMap)
      text = FieldUtils.resolveFieldInfoValueToTextMap(columnInfo, value);
    else
      text = FormatValue.format(dataItem, value, columnInfo.fieldName, columnInfo.dataType, columnInfo.format);

    return text;
  }

  getFieldValue(dataItem: object, fieldName: string): number | string | boolean | object | undefined {
    if (this.getRowInfo?.getFieldValue)
      return this.getRowInfo.getFieldValue(dataItem, fieldName);

    return FieldUtils.getFieldValue(dataItem, fieldName);
  }

  isIconColumn(columnInfo: ColumnInfo): boolean {
    if (columnInfo.fieldName === this.rowToggleColumnFieldName)
      return true;

    if (columnInfo.displayAsIcon)
      return true;

    return false;
  }

  isTextInputColumn(columnInfo: ColumnInfo): boolean {
    //if (columnInfo.dataEntryMode === DataEntryMode.TextInput)
    if ( ! this.textInputFieldNames)
      return false;

    return this.textInputFieldNames.includes(columnInfo.fieldName);
  }

  isTextColumn(columnInfo: ColumnInfo): boolean {

    return ! this.isTextInputColumn(columnInfo) && ! this.isIconColumn(columnInfo);
  }


  getIconColor(dataItem): string {
    let iconColor = ''
    if (this.getRowInfo?.getIconInfo) {
      const data = this.getRowInfo.getIconInfo(dataItem)
      if (data !== undefined && data.iconColor) {
        iconColor = data.iconColor;
      }
    }
    return iconColor;
  }

  getColumnIconName(dataItem: object, columnInfo: ColumnInfo): string {
    let iconName = '';
    if (this.getRowInfo?.getIconInfo) {
      const data = this.getRowInfo.getIconInfo(dataItem)

      if (data !== undefined && data.iconName) {
        iconName = data.iconName;
      }

      return iconName;
    }
  }

  isSelectedRow(row: {id: string }): boolean {
    return this.selectedRow === row;
  }

  newEntry(rowType: string | number | boolean) {
    this.newEntryEvent.emit(rowType);
  }

  dropRow(event: CdkDragDrop<any[]>) {
    moveItemInArray(this.columnHeadersLogic.rows, event.previousIndex, event.currentIndex);
    const orderEvent = { previousIndex: event.previousIndex, currentIndex: event.currentIndex, updatedTableRows: this.columnHeadersLogic.rows };
    this.onRowOrderChange.emit(orderEvent);
  }

  onRowClick(event: Event, row: {id: string}, rowIndex:number, columnIndex: number) {
    if (this.notDraggable) {
       event.stopPropagation();
    }
    if (!this.isDisabledRow(rowIndex)) {
      if (columnIndex == this.toggleColumnIndex) {
        this.toggleClicked(row);
      } else {
       this.rowClick.emit({row: row});
      }
    }
  }

  onDoubleClick(event: Event, row: {id: string}, rowIndex:number, columnIndex: number) {
    if (this.notDraggable) {
       event.stopPropagation();
    }
    if (!this.isDisabledRow(rowIndex)) {
      if (columnIndex == this.toggleColumnIndex) {
        // do nothing
      } else {
        this.rowDoubleClick.emit({row: row });
      }
    }
  }

  onClickTableDiv(event: Event) {
    if (this.nonRowClick)
      this.nonRowClick.emit();
  }

  moreMenuItemIsDisabled(key: string) {
    let disabled = false;
    if (this.moreMenuItems) {
      // catch case where we have toolbar buttons and ther eis no selected row
      if (this.moreMenuAsToolbarButtons && !this.selectedRow)
        disabled = true;
      else {
        let item = this.moreMenuItems.firstOrDefault(mmi => mmi.key == key);
        if (item)
          disabled = item.disabled;
      }
    }
    
    return disabled;
  }

  onMoreMenu(menuItem: string, row: ({id: string} | undefined)) {
    if (this.moreMenuItemIsDisabled(menuItem))
      return;

    this.onMoreMenuItem.emit({ row: row, menuItem: menuItem });
    if (menuItem === MoreKeys.Duplicate) {
      // propagating row click event when duplicating item from more menu
      // tslint:disable-next-line: deprecation
      // event?.stopPropagation();
      // tslint:disable-next-line: deprecation
      // event?.stopImmediatePropagation();

      // close more menu if focus shifted to duplicated new row
      const dropdownListElements = document.getElementsByClassName('dropdown-list show');
      const dropdownElements = document.getElementsByClassName('dropdown show');
      if (dropdownListElements && dropdownListElements.length > 0 && dropdownElements && dropdownElements.item && dropdownElements.item.length > 0) {
        const dropdownElement = dropdownElements.item(0) as HTMLElement;
        const dropdownListElement = dropdownListElements.item(0) as HTMLElement;

        if (dropdownElement && dropdownListElement) {
          dropdownListElement.classList.remove('show');
          dropdownElement.classList.remove('show');
        }
      }
    }
  }

  onRowKeyUp(event: KeyboardEvent, row?: { id: string }, rowIndex?: number, columnIndex?: number) {

    if (event.ctrlKey && event.key === "f") {
      event.stopPropagation();
      event.preventDefault();
    }

    if (this.focusOnTextInput)
      return;
  }


  onRowKeyDown(event: KeyboardEvent, row?: { id: string }, rowIndex?:number, columnIndex?:number) {

    if (event.ctrlKey && event.key === "f") {
      this.findState.setFocusToTextInput(this.id + "-");
      event.stopPropagation();
      event.preventDefault();
    }

    if (this.focusOnTextInput)
      return;

    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.onRowClick(event, row, rowIndex, columnIndex);
      this.onDoubleClick(event, row, rowIndex, columnIndex);
    } else if (event.key === KeyboardEventKey.Delete) {
      const menuItem = MoreKeys.Delete;
      this.onMoreMenuItem.emit({ row: row, menuItem: menuItem });
    } else if (event.key === KeyboardEventKey.ArrowUp) {
      const menuItem = MoreKeys.Up;
      this.onMoreMenuItem.emit({ row: row, menuItem: menuItem });
    } else if (event.key === KeyboardEventKey.ArrowDown) {
      const menuItem = MoreKeys.Down;
      this.onMoreMenuItem.emit({ row: row, menuItem: menuItem });
    }
  }

  onKeyPress(event: KeyboardEvent) {
    if (this.focusOnTextInput)
      return;

    if (event.key === KeyboardEventKey.Space) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  isDraggable(rowIndex: number): boolean {
    if (this.notDraggable || ! this._rowCollection || rowIndex >= this._rowCollection.length)
      return false;
    
    const row = this._rowCollection[rowIndex];
    if (this.getRowInfo?.getDragDropInfo) {
      const data = this.getRowInfo.getDragDropInfo(row);
      return data && data.isRowToDrag;
    }

    return true;
  }

  bkgdColor(rowIndex: number): string {
    if (this.getRowInfo?.getDisplayInfo) {
      const row = this._rowCollection[rowIndex];
      const data = this.getRowInfo.getDisplayInfo(row);
      return data ? data.bkgdColor : "";
    }

    return "";
  }

  getDragCursor(rowIndex: number): string {
    if (this.notDraggable)
      return ""; 

    let cursor = "move"
    if (this.getRowInfo?.getDragDropInfo) {
      const row = this._rowCollection[rowIndex];
      const data = this.getRowInfo.getDragDropInfo(row);
      if (data && ! data.isRowToDrag)
        cursor = "";
    }

    return cursor;
  }

  initializeSortHeader(reSort = false) {
    if (this._rowCollection && this.columnInfos && this.initialSortFieldName) {
      let columnInfo = this.columnInfos.firstOrDefault(ci => ci.fieldName == this.initialSortFieldName);
      if (columnInfo && reSort) {
        this.columnHeadersLogic.addSort(columnInfo.fieldName, columnInfo.dataType);
        this.columnHeadersLogic.sortRows();
      }
    }
  }


  initializeTextInputRows() {
    if (this._rowCollection && this.columnInfos && this.textInputFieldNames) {
      this._rowCollection.forEach((row, rowIndex) => {
        this.textInputFieldNames.forEach(textInputFieldName => {
          let columnInfo = this.columnInfos.firstOrDefault(ci => ci.fieldName === textInputFieldName);
          if (columnInfo) {
            let columnIndex = this.columnInfos.indexOf(columnInfo);
            let logic: TextInputLogic = this.getTextLogic(rowIndex, columnIndex);
            const value = this.getFieldValue(row, textInputFieldName);   
            if (logic && typeof value == "string" || typeof value == "number") {
              logic.clearError();
              logic.setInitialValue(value);
            }
          }
        });
      });
    }
  }

  getTextInputId(rowIndex: number, columnIndex: number): string {
    let row = this._rowCollection[rowIndex];
    return TableComponent.getTextInputId(row.id, columnIndex);
  }
  
  static getTextInputId(rowId: string, columnIndex: number): string {
    return "text-input-rowid-" + rowId + "-columnIndex-" + columnIndex;
  }

  getTextLogic(rowIndex: number, columnIndex): TextInputLogic {
    const  row = this._rowCollection[rowIndex];
    if ( ! row)
        return undefined;
    
    const textInputFieldName = this.textInputFieldNames[columnIndex];
    if ( ! textInputFieldName)
        return undefined;

    let logic = row[textInputFieldName + "Logic"] as TextInputLogic;

    return logic;
  }

  textColumnMaxLength(columnIndex: number): number {
    if (this.textInputFieldNames && columnIndex < this.textInputFieldNames.length && this.columnInfos) {
      let colInfo = this.columnInfos.firstOrDefault(ci => ci.fieldName === this.textInputFieldNames[columnIndex]);

      if (colInfo && colInfo.maxLengthOrValue)
        return colInfo.maxLengthOrValue;
    }

    return undefined;
  }

  textColumnPlaceholder(columnIndex: number): string {
    let placeholder = "";
    if (this.translation && this.columnInfos) {
      let columnInfo = this.columnInfos[columnIndex];
      if (columnInfo.placeholder == undefined)
        placeholder = this.translation.translate("enterFieldDisplayNamePlaceholder", columnInfo);
      else 
        placeholder = columnInfo.placeholder;
        
    }
    return placeholder;
  }

  // textInputEditComplete(event: Event, rowIndex: number, columnIndex: number) {
  //   let logic = this.getTextLogic(rowIndex);
  //   let row = this._rowCollection[rowIndex];    
  //   if (logic) {
  //     logic.clearError();
  //     let error = {errorCode: "", errorArgs: {}};
  //     let newValue = logic.value;
  //     if (this.validateInputField) {
  //       error = this.validateInputField.testChangedValue(row, this.columnInfos[columnIndex].fieldName, newValue);
  //       if (error && error.errorCode) {
  //         logic.errorCode = error.errorCode;
  //         logic.errorArgs = error.errorArgs;
  //       } 
  //     }

  //   if (this.textEditChanged && ! error.errorCode)
  //     this.textEditChanged.emit({rowIndex: rowIndex, newValue: logic.value});
  //   }
  // }

  // isDisabledRow(rowIndex: number) {
  //     let logic = this.getTextLogic(rowIndex);
  //     if ( ! logic)
  //         return false;

  //     let thisRowHasAnError = !!logic.errorCode;
  //     if (thisRowHasAnError)
  //         return false;
          
  //     const anyErrors = this._rowCollection.any(elem => {
  //         let index = this._rowCollection.indexOf(elem);
  //         let logic = this.getTextLogic(index);
  //         return !!logic.errorCode;
  //       });

  //     return anyErrors;
  // }

  textInputFocus(rowIndex: number, columnIndex: number) {
    this.focusOnTextInput = true;
    if (this._rowCollection) {
      let row = this._rowCollection[rowIndex];
      if (this.columnInfos) {
        let fieldName = this.columnInfos[columnIndex]?.fieldName;    
        this.rowClick.emit({row: row, textInputFieldName: fieldName});
        }
      }
  }

  textInputFocusOut(rowIndex: number, columnIndex: number) {
    this.focusOnTextInput = false;
  }
  
  textInputEditComplete(event: Event, rowIndex: number, columnIndex: number) {
    let logic = this.getTextLogic(rowIndex, columnIndex);
    let row = this._rowCollection[rowIndex];
    let fieldName = this.columnInfos[columnIndex]?.fieldName;    
    if (logic) {
      logic.clearError();
      let error = {errorCode: "", errorArgs: {}};
      let newValue = logic.value;
      if (this.validateInputField) {
        error = this.validateInputField.testChangedValue(row, fieldName, newValue);
        if (error && error.errorCode) {
          logic.errorCode = error.errorCode;
          logic.errorArgs = error.errorArgs;
        } 
      }

    if (this.textEditChanged && ! error.errorCode)
      this.textEditChanged.emit({row: row, fieldName: fieldName, newValue: logic.value});
    }
  }

  isDisabledRow(rowIndex: number) {
    if (this.disabled)
      return true;

    for (let columnIndex = 0; columnIndex < this.textInputFieldNames?.length; ++columnIndex) {
      let logic = this.getTextLogic(rowIndex, columnIndex);
      if (!logic) {
        this.isRowHasError.emit(true);
        return false;
      }

      let thisCellHasAnError = !!logic.errorCode;
      if (thisCellHasAnError) {
        this.isRowHasError.emit(true);
        return false;
      }
    }

    const anyRowErrors = this._rowCollection.any(elem => {
      let rowIndex = this._rowCollection.indexOf(elem);
      for (let columnIndex = 0; columnIndex < this.textInputFieldNames?.length; ++columnIndex) {
        let logic = this.getTextLogic(rowIndex, columnIndex);
        let thisCellHasAnError = logic ? !!logic.errorCode : false;
        if (thisCellHasAnError) {
          this.isRowHasError.emit(true);
          return true;
        }
      }
      this.isRowHasError.emit(false);
      return false;
    });

    const disableThisRow = anyRowErrors;

    return disableThisRow;
  }

}
