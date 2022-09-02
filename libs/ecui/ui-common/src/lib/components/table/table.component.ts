import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { SortingColumnHeadersLogic } from '../sorting-column-header/sorting-column-header.component';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { ColumnInfo, FormatParse } from "@hcworkspace/ecui/utils-common";
import { ValueToText } from "@hcworkspace/ecui/utils-common";
import { FormatValue } from "@hcworkspace/ecui/utils-common";
import { DropdownItem } from '../bs-dropdown/base-dropdown/base-dropdown';
import { MoreKeys } from '../more-menu/more-menu.component';
import { FieldUtils } from "@hcworkspace/ecui/utils-common";
import { KeyboardEventKey } from '../common/keyboard';

export enum ButtonTypes {
  Primary = '0', // 0 for primary button
  BsDropdown = '1' // 1 for button with dropdown options
}

@Component({
  selector: 'twineworkspace-table',
  templateUrl: './table.component.html',
  styleUrls: ['./table.component.scss']
})
export class TableComponent implements OnInit {
  private _rowCollection: object[] = [];
  private _selectedRow: object;
  public columnInfos: ColumnInfo[];

  @Input() id: string;
  @Input() tableTitle: string;
  @Input() buttonType: ButtonTypes;
  @Input() buttonText: string;
  @Input() columnHeadersLogic = new SortingColumnHeadersLogic<any>();
  @Input() isDisableButton = false;
  @Input() primaryButtonHeight = '40px';
  @Input() dropdownButtonHeight = '40px';
  @Input() moreMenuItems: DropdownItem[] = [];
  @Input() customGetFieldValue: (dataItem: object, fieldName: string) => any;
  @Input() leftIcon: string;
  @Input() emptyTableTitle: string;
  @Input() emptyTableMessage: string;
  @Input() rightIconIsMaterial: boolean;
  @Input() iconSize: string;
  @Input() showRowNumberColumn = false;
  @Input() showDragVertIcon = false;
  @Input() getIconInfo: (args: any) => { iconName: string; iconColor: string; };
  @Input() notSortable = false; // if true, this will prevent focusing or sorting of the header

  @Input() showRowToggleColumn: boolean;
  @Input() rowToggleColumnName = "";
  @Input() getRowToggleInfo: (args: any) => { hideToggle: boolean; disableToggle: boolean; state: boolean; };
  @Input() getRowDragDropInfo: (args: any) => { isRowToDrag: boolean };
  @Input() getRowDisplayInfo: (args: any) => { bkgdColor: string };

  @Input() fullSize = false;
  @Input() border = false;
  @Input() dropdownWidth: string;
  @Input('columnInfos') set setColumnInfos(data: ColumnInfo[]) {
    if (data.length > 0) {
      this.columnInfos = data;
    }
  }
  @Input('rowCollection') set setRowCollection(rows: object[]) {
    if (rows?.length > 0) {
      this._rowCollection = rows;
    }
  }
  @Input('selectedRow') set setSelectedRow(row: object) {
    this._selectedRow = row;
  }

  // Bs button item options
  @Input('addOptions') set setAddOptions(options: ValueToText[]) {
    if (options) {
      this.loadButtonMenu(options);
    }
  }

  @Output() newEntryEvent = new EventEmitter<any>();
  @Output() rowClick = new EventEmitter();
  // tslint:disable-next-line: no-output-on-prefix
  @Output() onMoreMenuItem = new EventEmitter<{ row: object, menuItem: string }>();
  // tslint:disable-next-line: no-output-on-prefix
  @Output() onRowOrderChange = new EventEmitter<{ previousIndex: number, currentIndex: number }>();

  menuItems: DropdownItem[] = [];
  private digitWidth: number;
  private unsubscribe = new Subject<void>();

  constructor(private translation: TranslocoService) {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    const metrics = context.measureText("0");
    this.digitWidth = metrics.width;
  }

  ngOnInit() {

  }

    toggleClicked(row: object) {
    if (this.onMoreMenuItem && this.getRowToggleInfo) {
      const info = this.getRowToggleInfo(row);
      if (!(info.hideToggle || info.disableToggle)) {
        const command: string = info.state ? MoreKeys.TurnOff : MoreKeys.TurnOn;
        this.onMoreMenuItem.emit({ row: row, menuItem: command });
      }
    }
  }

  getToggleState(row: object): boolean {
    if (!this.getRowToggleInfo)
      return false;

    const info = this.getRowToggleInfo(row);
    return info && info.state;
  }

  getToggleVisible(row: object): boolean {
    if (!this.getRowToggleInfo)
      return false;

    const info = this.getRowToggleInfo(row);
    return info && !info.hideToggle;
  }

  getMoremenuVisible(row: object): boolean {
    if (!this.getRowToggleInfo)
      return true;

    const info = this.getRowToggleInfo(row);
    return info && !info.hideToggle;
  }

  getToggleDisabled(row: object): boolean {
    if (!this.getRowToggleInfo)
      return false;

    const info = this.getRowToggleInfo(row);
    return info && info.disableToggle;
  }

  get isButtonDropDown(): boolean {
    return this.buttonType === ButtonTypes.BsDropdown;
  }

  loadButtonMenu(options: ValueToText[]) {
    this.menuItems.clear();

    if (this.isButtonDropDown) {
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


  get rowCollection(): object[] {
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
    if (this.customGetFieldValue)
      return this.customGetFieldValue(dataItem, fieldName);

    return FieldUtils.getFieldValue(dataItem, fieldName);
  }

  isIconColumn(columnInfo: ColumnInfo): boolean {
    // TODO: remove this temp code
    //if (columnInfo.fieldName === this.columnNameForDotIcon)
    //  return true;

    if (columnInfo.displayAsIcon)
      return true;

    return false;
  }

  getIconColor(dataItem): string {
    let iconColor = ''
    if (this.getIconInfo) {
      const data = this.getIconInfo(dataItem)
      if (data !== undefined && data.iconColor) {
        iconColor = data.iconColor;
      }
    }
    return iconColor;
  }

  getColumnIconName(dataItem: object, columnInfo: ColumnInfo): string {
    //   const value = this.getFieldValue(dataItem, columnInfo.fieldName)

    //   let iconName = FieldUtils2.resolveFieldInfoValueToTextMap(columnInfo, value);

    //   return iconName;
    let iconName = '';
    if (this.getIconInfo) {
      const data = this.getIconInfo(dataItem)

      if (data !== undefined && data.iconName) {
        iconName = data.iconName;
      }

      return iconName;
    }
  }

  isSelectedRow(row: object): boolean {
    return this._selectedRow === row;
  }

  newEntry(rowType: string | number | boolean) {
    this.newEntryEvent.emit(rowType);
  }

  // AddRows by passing in a new rowCollection via the Input
  //  addRow(data: object) {
  //    this._rowCollection.push(data);
  //  }

  dropRow(event: CdkDragDrop<any[]>) {
    moveItemInArray(this.columnHeadersLogic.rows, event.previousIndex, event.currentIndex);
    const orderEvent = { previousIndex: event.previousIndex, currentIndex: event.currentIndex, updatedTableRows: this.columnHeadersLogic.rows };
    this.onRowOrderChange.emit(orderEvent);
  }

  onRowClick(row: object) {
    //this.columnHeadersLogic.rows.forEach(x=> x.isRowSelected = false);
    this.rowClick.emit(row);
  }

  onMoreMenu(menuItem: string, row: Object | undefined) {
    if (menuItem === MoreKeys.Delete) {
      this.onMoreMenuItem.emit({ row: row, menuItem: menuItem });
    }

    else if (menuItem === MoreKeys.Duplicate) {
      this.onMoreMenuItem.emit({ row: row, menuItem: menuItem });

      // propagating row click event when duplicating item from more menu
      // tslint:disable-next-line: deprecation
      // event?.stopPropagation();
      // tslint:disable-next-line: deprecation
      // event?.stopImmediatePropagation();

      // close more menu if focus shifted to duplicated new row
      const dropdownListElements = document.getElementsByClassName('dropdown-list show');
      const dropdownElements = document.getElementsByClassName('dropdown show');
      if (dropdownListElements && dropdownListElements.length > 0) {
        const dropdownElement = dropdownElements.item(0) as HTMLElement;
        const dropdownListElement = dropdownListElements.item(0) as HTMLElement;

        if (dropdownElement && dropdownListElement) {
          dropdownListElement.classList.remove('show');
          dropdownElement.classList.remove('show');
        }
      }
    }
  }

  onRowKeyUp(event: KeyboardEvent, row: object) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.onRowClick(row);
    }
    if (event.key === KeyboardEventKey.Delete) {
      const menuItem = MoreKeys.Delete;
      this.onMoreMenuItem.emit({ row: row, menuItem: menuItem });
    }
  }

  onKeyPressRow(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Space) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  isDragable(rowIndex: number): boolean {
    if (this.getRowDragDropInfo) {
      const data = this.getRowDragDropInfo(rowIndex);
      return data && !data.isRowToDrag;
    }

    return false;
  }

  bkgdColor(rowIndex: number): string {
    if (this.getRowDisplayInfo) {
      const data = this.getRowDisplayInfo(rowIndex);
      return data ? data.bkgdColor : "";
    }

    return "";
  }

  getCursor(rowIndex: number): string {
    if (this.getRowDragDropInfo) {
      const data = this.getRowDragDropInfo(rowIndex);
      if (data && data.isRowToDrag)
        return 'grab';
    }
    return "";
  }
}
