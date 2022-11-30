import { Component, OnInit, ViewChild, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { LabEqBlendedRateTableDto, LabEqCrewDto, LabEqDbDto, LabEqDbsFacade, LabEqRateTableDto, LabEqTradeDto, LabEqType } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import {
  SnackbarService,
  BsComponentModalComponent,
  TextInputLogic,
  TableValidateInputField,
  TableComponent,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
  MoreKeys,
  DropdownItem
} from '@hcworkspace/ecui/ui-common';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { Router } from '@angular/router';
import { FieldPath, FieldUtils, FocusHelper } from "@hcworkspace/ecui/utils-common";
import { LabEqDbTableDefinition, TableId } from '../../models/tablels'
import { LabEquipHelper } from '../../utils/table.helper';
import { LabEqItem, LabEqItemRow } from '../../models/labeqitemrow';

@Component({
  selector: 'twineworkspace-labor-equipment-dbs',
  templateUrl: './labeqdb.component.html',
  styleUrls: ['./labeqdb.component.scss']
})
export class LabEqDbTableComponent implements OnInit, OnDestroy {
  @Input() databases$: Observable<LabEqDbDto[]>;
  @ViewChild("newRecordModal") newRecordModal: BsComponentModalComponent;

  @Output() createItem = new EventEmitter<LabEqItem>();
  @Output() updateItem = new EventEmitter<LabEqItem>();
  @Output() deleteItem = new EventEmitter<string>();

  table: LabEqDbTableDefinition;
  codeLabel: string = "Code";
  nameLabel: string = "Name";
  lastModifiedLabel: string;
  unsubscribe = new Subject<void>();
  featureRateTablesAndCrews = false;
  validateInputField: TableValidateInputField;
  public labEqDbDto: LabEqDbDto = {} as LabEqDbDto;
  public isNewLabEqDb = false;
  public databaseNameLogic = new TextInputLogic();
  public existingOtherLabEqDbNames: string[] = [];
  private focusHelper = new FocusHelper();
  public showHeaderCard = false;

  constructor(
    public labEqDbsFacade: LabEqDbsFacade,
    private readonly _snackbarService: SnackbarService,
    private translation: TranslocoService,
    private readonly router: Router) {

    this.initTables();

    this.validateInputField = new TableValidateInputField();
    this.validateInputField.testChangedValue = (item: LabEqItemRow, fieldName: string, newValue: any) => { return this.validateFieldChange(item, fieldName, newValue); };
  }

  initData() {
    this.table.isLoading = true;
    this.databases$?.pipe(takeUntil(this.unsubscribe)).subscribe((allLabEqDbs) => {
      this.table.items = [];
      allLabEqDbs.forEach(labEqDbDto => {
        let newLabEqItem = new LabEqItemRow(TableId.databases, labEqDbDto);
        this.table.items.push(newLabEqItem);
      });

      let labEqDbDto = allLabEqDbs.firstOrDefault(dto => dto.id == TableId.databases);
      if (labEqDbDto) {
        this.labEqDbDto = labEqDbDto;
      } else {
        this.isNewLabEqDb = true;
        this.labEqDbDto.name = "";
        this.labEqDbDto.type = LabEqType.Labor;
        this.labEqDbDto.id = TableId.databases;
      }

      this.databaseNameLogic.setValueDirect(this.labEqDbDto.name ?? "");
      this.existingOtherLabEqDbNames = allLabEqDbs.filter(dto => dto.id !== TableId.databases).map(rec => rec.name ?? "");
      this.table.isLoading = false;
    });
  }

  validateFieldChange(row: LabEqItemRow, fieldName: string, newValue: string): { errorCode: string, errorArgs: object } {
    const table = this.table;
    const value = newValue.trim();
    const error = { errorCode: "", errorArgs: {} };
    const isCodeField = fieldName == FieldPath.nameof<LabEqItemRow>("code");
    const keyFieldName = table.hasCodeField ? isCodeField : !isCodeField;

    if (keyFieldName) {
      if (!value) {
        if (!row.isNewItem)
          error.errorCode = "fieldIsRequired";
      } else {
        const dupValue = table.items.firstOrDefault(item => item != row && item[fieldName] === value);

        if (dupValue) {
          error.errorCode = isCodeField ? "codeAlreadyExists2" : "nameAlreadyExists2";
        }
      }
    }

    return error;
  }

  databaseNameEditingComplete() {
    if (this.databaseNameLogic.hasChanges) {
      let currentName = this.labEqDbDto ? this.labEqDbDto.name : "";
      let newName = this.databaseNameLogic.value.trim();

      if (newName != currentName) {
        // update to db
        if (!newName) {
          this.databaseNameLogic.errorCode = "fieldIsRequired";
        } else if (this.existingOtherLabEqDbNames.includes(newName)) {
          this.databaseNameLogic.errorCode = "nameAlreadyExists2";
        } else {
          this.labEqDbDto.name = newName;
          this.labEqDbDto.lastModified = new Date();
          if (!this.labEqDbDto.id)
            this.labEqDbDto.id = FieldUtils.createGuidString();

          if (this.isNewLabEqDb) {
            this.isNewLabEqDb = false;
            this.labEqDbsFacade.createLabEqDb(this.labEqDbDto);
          } else {
            const patch = new JsonPatch();
            patch.replace("/name", newName);
            //patch.replace("/lastModified", this.labEqDbDto.lastModified);
            this.labEqDbsFacade.updateLabEqDb(this.labEqDbDto);
            this.databaseNameLogic.value = newName;
          }
        }
      }
    }
  }

  ngOnInit(): void {
    this.initData();
  }

  ngOnDestroy(): void {
    this.unsubscribe.next()
  }

  initTables() {
    this.table = new LabEqDbTableDefinition(TableId.databases, LabEquipHelper.createTableColumnInfos(TableId.databases, this.codeLabel, this.nameLabel, this.lastModifiedLabel), this.translation, this._snackbarService);
    this.loadMemberMoreMenuItems(this.table);
  }

  loadMemberMoreMenuItems(table: LabEqDbTableDefinition) {
    table.moreMenuItems.clear();

    let moreMenuItem = new DropdownItem(this.translation.translate("delete"));
    moreMenuItem.key = MoreKeys.Delete;
    moreMenuItem.icon = "delete";
    moreMenuItem.isSvgIcon = false;
    table.moreMenuItems.push(moreMenuItem);

    moreMenuItem = new DropdownItem(this.translation.translate("duplicate"));
    moreMenuItem.key = MoreKeys.Duplicate;
    moreMenuItem.icon = "content_copy";
    moreMenuItem.isSvgIcon = false;
    table.moreMenuItems.push(moreMenuItem);

    if (table.id != TableId.trades) {
      moreMenuItem = new DropdownItem(this.translation.translate("edit"));
      moreMenuItem.key = MoreKeys.Edit;
      moreMenuItem.icon = "edit";
      moreMenuItem.isSvgIcon = false;
      table.moreMenuItems.push(moreMenuItem);
    }
  }


  onTableKey(event: KeyboardEvent, table: LabEqDbTableDefinition) {
    if (event.ctrlKey && event.key === "f") {
      table.findState.setFocusToTextInput(table.id + "-");

      event.stopPropagation();
      event.preventDefault();
    }
  }

  onTableKeyUp(event: KeyboardEvent, table: LabEqDbTableDefinition) {
    //console.log("onTableKeyUp Key " + (event.ctrlKey ? "ctrl+" : "") + event.key);
    this.onTableKey(event, table);
  }

  onTableKeyDown(event: KeyboardEvent, table: LabEqDbTableDefinition) {
    //console.log("onTableKeyDown Key " + (event.ctrlKey ? "ctrl+" : "") + event.key);
    this.onTableKey(event, table);
  }


  onClickOutside(tableId) {
    /*
    const table = this.tables.find(t => t.id == tableId);
    if (table)
      table.selectedId = undefined;
    */
    //should we unselect all?
    // for (var ix; ix < this.tables.length; ix++) {
    //   const table = this.tables[ix];
    //   table.selectedId = undefined;
    // }
  }

  onRowClick(event: { row: LabEqItemRow, textInputFieldName: string }) {
    this.table.selectedRow = event.row;
    this.table.refreshMoreMenuItems();
  }

  onRowDoubleClick(event: { row: LabEqItemRow }) {
    this.table.selectedRow = event.row;
    this.editLabEqItemRow(event.row);
  }

  editLabEqItemRow(row: LabEqItemRow) {
    if (row.tableId == TableId.trades) {
      // we have no edit panel for trades, so set focus to code field
      const codeElementId = TableComponent.getTextInputId(row.id, 0);
      this.focusHelper.requestFocusOnId(codeElementId);
    } else if (row.tableId == TableId.rateTables) {
      this.router.navigate(["labor/ratetable/" + row.id]);
    } else if (row.tableId == TableId.crews) {
      this.router.navigate(["labor/crew/" + row.id]);
    } else if (row.tableId == TableId.blends) {
      this.router.navigate(["labor/blendedratetable/" + row.id]);
    } else if (row.tableId == TableId.databases) {
      this.labEqDbsFacade.setSelectedDbId(row.id);
      this.router.navigate(["labor/tables/" + row.id]);
    }
  }

  onNonRowClick(tableId: TableId) {
    this.table.selectedId = undefined;
    this.table.refreshMoreMenuItems();
  }

  createLabEqItemRow(tableId: TableId, duplicateFromRow?: LabEqItemRow): LabEqItemRow {
    if (tableId !== TableId.databases && this.isNewLabEqDb && this.showHeaderCard) {
      const message = this.translation.translate("labeqdbs.nameRequiredMessage");
      this.focusHelper.requestFocusOnId("databaseName");
      this.showSnackbar(message, SnackbarEntryMessageType.Error);
      return undefined;
    }

    const table = this.table;
    let item = this.createLabEqItemDto(tableId);

    let newLabEqItemRow = new LabEqItemRow(tableId, item, true);

    // if (duplicateFromRow)
    //   this.copyFromItemRow(table, newLabEqItemRow, duplicateFromRow);

    table.items = [...table.items, newLabEqItemRow];

    //if (tableId === TableId.trades || tableId === TableId.crews) {
    const current = table.selectedRow;
    let codeElementId: string;
    if (current && current.isNewItem) {
      // if the selection is already on a new item, don't move to another new item
      codeElementId = TableComponent.getTextInputId(current.id, 0);
    } else {
      codeElementId = TableComponent.getTextInputId(item.id, 0);
      table.selectedId = item.id;
    }

    this.focusHelper.requestFocusOnId(codeElementId);

    table.setEmptyState();

    return newLabEqItemRow;
  }

  createLabEqItemDto(tableId: TableId): LabEqItem {
    let item: LabEqItem;
    if (tableId === TableId.trades)
      item = new LabEqTradeDto();
    else if (tableId === TableId.crews)
      item = new LabEqCrewDto();
    else if (tableId === TableId.rateTables)
      item = new LabEqRateTableDto();
    else if (tableId === TableId.blends)
      item = new LabEqBlendedRateTableDto();
    else if (tableId === TableId.databases)
      item = new LabEqDbDto();

    return item;
  }

  showSnackbar(
    message: string,
    messageType: SnackbarEntryMessageType,
    actionType = SnackbarEntryActionType.None,
    data?: any,
    action?: any
  ) {
    if (data && actionType !== SnackbarEntryActionType.None) {
      this._snackbarService.show("labeqdbs", messageType, message, actionType, (data) => action(data), data);
    } else {
      this._snackbarService.show("labeqdbs", messageType, message, actionType);
    }
  }

  invokeCommandOnRow(event: { row: LabEqItemRow, menuItem: string }) {
    if (!event)
      return;

    if (event.menuItem === MoreKeys.Delete) {
      this.deleteItemFromService(event.row)
    } else if (event.menuItem === MoreKeys.Duplicate) {
      //this.duplicateLabEqItemRow(event.row)
    } else if (event.menuItem === MoreKeys.Edit) {
      this.editLabEqItemRow(event.row)
    } else if (event.menuItem === MoreKeys.Up || event && event.menuItem === MoreKeys.Down) {
      const table = this.table;
      let index = table.items.indexOf(event.row);
      if (event.menuItem === MoreKeys.Up && index > 0)
        table.selectedId = table.items[index - 1].id;
      else if (event.menuItem === MoreKeys.Down && index + 1 < table.items.length)
        table.selectedId = table.items[index + 1].id;
    }
  }

  deleteItemFromService(row: LabEqItemRow) {
    if (row.isNewItem) {
      // wait, it's a new item (never created in service) so nothing to do, actually
      this.deleteSucceeded(row);
    } else {
      row.isNewItem = false;
      this.table.refreshMoreMenuItems();
      this.deleteItem.emit(row.labEqItem.id);
    }
  }

  deleteSucceeded(item: LabEqItemRow) {
    const table = this.table;
    let index = table.items.indexOf(item);
    if (index >= 0) {
      //item.labeqItem.isDeleted = true;
      table.items.remove(item);
      table.items = [...table.items];
      if (index >= table.items.length)
        index = table.items.length - 1;

      table.selectedId = undefined;
      if (index >= 0)
        table.selectedId = table.items[index].id;

      table.setEmptyState();
    }
  }

  onTextEditChanged(event: { row: LabEqItemRow, fieldName: string, newValue: string }) {
    const row = event.row;
    const fieldName = event.fieldName;
    const table = this.table;
    const oldValue = row.labEqItem[fieldName];
    const newValue = event.newValue.trim();

    row.labEqItem[fieldName] = newValue;

    // catch the case where user entered a name but did not enter a code
    if (table.hasCodeField && fieldName !== FieldPath.nameof<LabEqItemRow>("code") && newValue && !row.code.trim()) {
      row.codeLogic.errorCode = "fieldIsRequired";
      return;
    }

    if (oldValue != newValue) {
      if (!row.isNewItem) {
        this.updateFieldToService(row, fieldName, newValue);
      } else if (newValue) {
        this.addItemToService(row);
      }
    }
  }

  updateFieldToService(row: LabEqItemRow, fieldName: string, newValue: string) {
    const patch = new JsonPatch();
    row.labEqItem.lastModified = new Date();
    patch.replace(fieldName, newValue);
    patch.replace(FieldPath.nameof<LabEqItemRow>("lastModified"), row.labEqItem.lastModified);

    //this.patchToFacade(row.labEqItem, row.tableId, patch);
    this.updateItem.emit(row.labEqItem)
  }

  addItemToService(row: LabEqItemRow) {
    row.labEqItem.lastModified = new Date();
    row.isNewItem = false;
    this.table.refreshMoreMenuItems();

    if (!row.id)
      row.id = FieldUtils.createGuidString();

    this.createItem.emit(row.labEqItem);
  }

}
