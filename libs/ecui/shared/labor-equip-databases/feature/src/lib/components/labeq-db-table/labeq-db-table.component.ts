import {
  Component,
  OnInit,
  ViewChild,
  OnDestroy,
  Input,
  Output,
  EventEmitter,
  AfterViewChecked,
  AfterViewInit,
  ChangeDetectionStrategy,
} from '@angular/core';
import { LabEqDbDto, LabEqDbsFacade, LabEqType } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { Subject } from 'rxjs';
import { TranslocoService, TranslocoDirective } from '@jsverse/transloco';
import {
  SnackbarService,
  TextInputLogic,
  TableValidateInputField,
  TableComponent,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
  MoreKeys,
  ConfirmModalData,
  BsConfirmModalComponent,
} from '@hcworkspace/ecui/ui-common';
import { FieldPath, FieldUtils, FocusHelper, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { LabEqDbTableDefinition, TableType } from '../../models/tables';
import { LabEqItem } from '../../models/lab-eq-item.interface';
import { LabEqItemRow } from '../../models/lab-eq-item-row';
import { LabEqService } from '../../utils/labeq-service';
import { filter, takeUntil } from 'rxjs/operators';
import { UserAppSettingManager } from '@hcworkspace/ecui/ui-common';
import { UserAppSettingsLabEqDb, UserDataModelValue } from '@hcworkspace/ecui/ui-common-model';
import { NgClass } from '@angular/common';
import { cloneDeep } from 'lodash';

@Component({
  selector: 'twineworkspace-labor-equipment-dbs-table',
  templateUrl: './labeq-db-table.component.html',
  styleUrls: ['./labeq-db-table.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslocoDirective, NgClass, TableComponent, BsConfirmModalComponent],
})
export class LabEqDbTableComponent implements OnInit, OnDestroy, AfterViewChecked, AfterViewInit {
  @Input() items: LabEqItem[];
  @Input() table: LabEqDbTableDefinition;
  @Input() tableType: TableType;
  @Input() showConfirmDeleteDialog = false;
  @Input() confirmDeleteDialogData: ConfirmModalData;

  @Output() createItem = new EventEmitter<LabEqItem>();
  @Output() updateItem = new EventEmitter<LabEqItem>();
  @Output() deleteItem = new EventEmitter<string>();
  @Output() editItem = new EventEmitter<LabEqItem>();
  @Output() duplicateItem = new EventEmitter<LabEqItem>();
  @Output() selectedTable = new EventEmitter<LabEqDbTableDefinition>();

  @ViewChild('deleteConfirmModal') deleteConfirmModal: BsConfirmModalComponent;
  untitled: string;
  crewLabel: string;
  laborDbLabel: string;
  unsubscribe = new Subject<void>();
  validateInputField: TableValidateInputField;
  private userSettings = {} as UserAppSettingsLabEqDb;
  private userSettingsKey = FieldPath.nameof<UserDataModelValue>('labEqDbTables');
  public labEqDbDto: LabEqDbDto = {} as LabEqDbDto;
  public isNewLabEqDb = false;
  public databaseNameLogic = new TextInputLogic();
  public existingOtherLabEqDbNames: string[] = [];
  private focusHelper = new FocusHelper();
  public showHeaderCard = false;
  disableCreateButton = false;
  private translationLanguageChanged: TranslationLanguageChanged;
  public tableDivObserver: { disconnect: () => void; observe: (HTMLElement) => void };
  rateTablesName = 'Rate Tables';
  crewTablesName = 'Crews';
  laborTablesName = 'Labor Databases';
  deleteConfirmModalData: LabEqItemRow;

  constructor(
    private readonly _snackbarService: SnackbarService,
    private userAppSettingManager: UserAppSettingManager,
    private labeqService: LabEqService,
    public labEqDbsFacade: LabEqDbsFacade,
    private translation: TranslocoService
  ) {
    this.validateInputField = new TableValidateInputField();
    this.validateInputField.testChangedValue = (item: LabEqItemRow, fieldName: string, newValue: any) => {
      return this.validateFieldChange(item, fieldName, newValue);
    };

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
  }

  languageChanged() {
    if (this.table) {
      this.table.languageChanged();
    }

    this.untitled = this.translation.translate('labeq.rateTables.untitled');
    this.crewLabel = this.translation.translate('labeq.crews.crewCode');
    this.laborDbLabel = this.translation.translate('labeqdbs.laborDatabase');
  }

  initData() {
    if (this.table) {
      this.loadUserSettings();
    }

    if (this.items && this.table) {
      const items = this.items;
      this.table.isLoading = true;
      this.table.items = [];

      items.forEach((labEqDbDto) => {
        if (!labEqDbDto.isDeleted) {
          let newLabEqItem = new LabEqItemRow(this.tableType, { ...labEqDbDto }, false, this.table.hasCodeField);
          this.table.items.push(newLabEqItem);
        }
      });

      this.table.items.sort((a, b) => {
        let cmp = 0;
        if (this.table.hasCodeField) {
          cmp = FieldUtils.compareCodeAndName(a, b);
        } else {
          cmp = FieldUtils.compareStrings(a.name, b.name);
        }

        return cmp;
      });

      if (this.tableType === TableType.databases) {
        let labEqDbDto = items.find((dto) => dto.id == this.tableType);
        if (labEqDbDto) {
          this.labEqDbDto = labEqDbDto as LabEqDbDto;
        } else {
          this.isNewLabEqDb = true;
          this.labEqDbDto.name = '';
          this.labEqDbDto.type = LabEqType.Labor;
          this.labEqDbDto.id = this.tableType;
        }

        this.databaseNameLogic.setValueDirect(this.labEqDbDto.name ?? '');
        this.existingOtherLabEqDbNames = items.filter((dto) => dto.id !== this.tableType).map((rec) => rec.name ?? '');
      }

      this.table.isLoading = false;
    }
  }

  validateFieldChange(
    row: LabEqItemRow,
    fieldName: string,
    newValue: string
  ): { errorCode: string; errorArgs: object } {
    this.disableCreateButton = false;
    const table = this.table;
    const value = newValue.trim();
    const error = { errorCode: '', errorArgs: {} };
    const isCodeField = fieldName == FieldPath.nameof<LabEqItemRow>('code');
    const keyFieldName = table.hasCodeField ? isCodeField : !isCodeField;

    if (keyFieldName) {
      if (!value) {
        if (!row.isNewItem) {
          error.errorCode = 'fieldIsRequired';
        }
        this.disableCreateButton = true;
      } else {
        const dupValue = table.items.find(
          (item) => item != row && FieldUtils.sameLocaleLowerCase(item[fieldName], value)
        );

        if (dupValue) {
          error.errorCode = isCodeField ? 'codeAlreadyExists2' : 'nameAlreadyExists2';
          this.disableCreateButton = true;
        }
      }
    }

    return error;
  }

  ngOnInit(): void {
    this.tableDivObserver = new ResizeObserver((entries) => this.resizeObserverCallback(entries));

    this.initData();
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
    this.translationLanguageChanged.destroy();
    this.destroyTableSizeObserver();
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }

  ngAfterViewInit() {
    if (this.table && this.table.isVisible) {
      this.table.containerDiv = document.getElementById(this.table.containerDivId);
      if (this.table.containerDiv) {
        const height = this.table.containerDiv.style.height;
        this.tableDivObserver.observe(this.table.containerDiv);
      }
    }
  }

  onTableKey(event: KeyboardEvent, table: LabEqDbTableDefinition) {
    if (event.ctrlKey && event.key === 'f') {
      table.findState.setFocusToTextInput(table.tableType + '-');

      event.stopPropagation();
      event.preventDefault();
    }
  }

  onTableKeyUp(event: KeyboardEvent, table: LabEqDbTableDefinition) {
    this.onTableKey(event, table);
  }

  onTableKeyDown(event: KeyboardEvent, table: LabEqDbTableDefinition) {
    this.onTableKey(event, table);
  }

  onRowClick(event: { row: LabEqItemRow; textInputFieldName: string }) {
    this.selectedTable.emit(this.table);
    this.table.selectedRow = event.row;
    this.table.refreshMoreMenuItems();
  }

  onRowDoubleClick(event: { row: LabEqItemRow }) {
    this.selectedTable.emit(this.table);
    this.table.selectedRow = event.row;
    if (event.row.tableType === TableType.rateTables) {
      if (event.row.nameLogic.hasValue && event.row.lastModified) {
        this.labeqService.createRateTableSelected(false);
      }
    }
    this.editLabEqItemRow(event.row);
  }

  editLabEqItemRow(row: LabEqItemRow) {
    this.editItem.emit(row.labEqItem);
  }

  onNonRowClick() {
    this.table.selectedRow = undefined;
    this.table.refreshMoreMenuItems();
  }

  copyFromItemRow(copyTo: LabEqItemRow, copyFrom: LabEqItemRow) {
    const copyOfTemplate = this.translation.translate('copyOf');
    const copyCountOfTemplate = this.translation.translate('copyCountOf');
    const idTo = copyTo.id;

    copyTo.copyFrom(copyFrom);

    copyTo.id = idTo;

    // now make a new code/name
    if (this.table.hasCodeField) {
      const maxLength = this.table.columnInfos[0].maxLengthOrValue;
      const newCode = FieldUtils.getCopyOfName(
        copyFrom.code,
        this.table.items.map((i) => i.code),
        maxLength,
        copyOfTemplate,
        copyCountOfTemplate
      );

      copyTo.code = newCode;
      copyTo.name = copyFrom.name;
    } else {
      const maxLength = this.table.columnInfos[0].maxLengthOrValue;
      const newName = FieldUtils.getCopyOfName(
        copyFrom.name,
        this.table.items.map((i) => i.name),
        maxLength,
        copyOfTemplate,
        copyCountOfTemplate
      );

      copyTo.name = newName;
    }
  }

  createLabEqItemRow(tableTitle?: string, duplicateFromRow?: LabEqItemRow): LabEqItemRow {
    const isNewItem = this.table.items.find((i) => i.isNewItem);
    if (!duplicateFromRow && isNewItem) {
      return;
    }

    this.selectedTable.emit(this.table);
    const tableType = this.table.tableType;
    // if (tableType !== tableType.databases && this.isNewLabEqDb && this.showHeaderCard) {
    //   const message = this.translation.translate("labeqdbs.nameRequiredMessage");
    //   this.focusHelper.requestFocusOnId("databaseName");
    //   this.showSnackbar(message, SnackbarEntryMessageType.Error);
    //   return undefined;
    // }

    const table = this.table;
    let dto = LabEqItemRow.createLabEqItemDto(tableType);

    let newLabEqItemRow = new LabEqItemRow(tableType, dto, true, this.table.hasCodeField);

    if (duplicateFromRow) {
      this.copyFromItemRow(newLabEqItemRow, duplicateFromRow);
    } else if (tableTitle === this.rateTablesName) {
      const defaultName = this.generateDefaultValue(this.untitled, 'name');
      newLabEqItemRow.nameLogic.setValueDirect(defaultName);
      this.onTextEditChanged({ row: newLabEqItemRow, fieldName: 'name', newValue: defaultName });
    } else if (tableTitle === this.crewTablesName) {
      const defaultCode = this.generateDefaultValue(this.crewLabel, 'code');
      newLabEqItemRow.codeLogic.setValueDirect(defaultCode);
      this.onTextEditChanged({ row: newLabEqItemRow, fieldName: 'code', newValue: defaultCode });
    } else if (tableTitle === this.laborTablesName) {
      const defaultName = this.generateDefaultValue(this.laborDbLabel, 'name');
      newLabEqItemRow.nameLogic.setValueDirect(defaultName);
      this.onTextEditChanged({ row: newLabEqItemRow, fieldName: 'name', newValue: defaultName });
    }

    table.items = [...table.items, newLabEqItemRow];

    const current = table.selectedRow;
    let codeElementId: string;
    if (current && current.isNewItem) {
      // if the selection is already on a new item, don't move to another new item
      codeElementId = TableComponent.getTextInputId(current.id, 0);
    } else {
      codeElementId = TableComponent.getTextInputId(dto.id, 0);
      table.selectedRow = newLabEqItemRow;
    }

    this.focusHelper.requestFocusOnId(codeElementId);

    if (duplicateFromRow && this.duplicateItem) {
      this.duplicateItem.emit(newLabEqItemRow.labEqItem);
    }

    if (!duplicateFromRow) {
      this.disableCreateButton = true;
      if (tableTitle === this.rateTablesName) {
        this.labEqDbsFacade.getCreatedRateTable$
          .pipe(
            filter((createdRateTable) => !!createdRateTable),
            takeUntil(this.unsubscribe)
          )
          .subscribe((createdRateTable) => {
            this.labeqService.createRateTableSelected(true);
            this.editLabEqItemRow(newLabEqItemRow);
          });
      }
    }

    return newLabEqItemRow;
  }

  showSnackbar(
    message: string,
    messageType: SnackbarEntryMessageType,
    actionType = SnackbarEntryActionType.None,
    data?: any,
    action?: any
  ) {
    if (data && actionType !== SnackbarEntryActionType.None) {
      this._snackbarService.show('labeqdbs', messageType, message, actionType, (data) => action(data), data);
    } else {
      this._snackbarService.show('labeqdbs', messageType, message, actionType);
    }
  }

  resizeObserverCallback(entries: ResizeObserverEntry[]) {
    entries.forEach((entry) => {
      if (this.table && this.table.isVisible) {
        const element = this.table.containerDiv;
        if (element && element.style) {
          const height = element.style.height;
          if (this.table.containerDivHeight != height) {
            this.table.containerDivHeight = height;
          }
        }
      }
    });
  }

  destroyTableSizeObserver() {
    if (this.tableDivObserver) {
      this.saveUserSettings();
      this.tableDivObserver.disconnect();
    }
  }

  loadUserSettings() {
    this.userAppSettingManager.getSettingByKeys(this.userSettingsKey).subscribe((settings) => {
      if (this.table) {
        this.userSettings = settings ? cloneDeep(settings) : ({} as UserAppSettingsLabEqDb);
        if (this.userSettings.page?.closedTables) {
          let isClosed = this.userSettings.page.closedTables[this.table.tableType] ?? false;

          this.table.isVisible = !isClosed;
        }

        if (this.userSettings.page?.tableHeights) {
          let height = this.userSettings.page.tableHeights[this.table.tableType];
          if (height) {
            this.table.containerDivHeight = height;
          }
        }
      }
    });
  }

  saveUserSettings() {
    let anyNonDefaults =
      !this.table.isVisible ||
      (this.table.isResizable && this.table.containerDivHeight !== LabEqDbTableDefinition.resizableDivHeightDefault);
    if (anyNonDefaults) {
      this.saveUserSettingsNonDefaults();
    }
  }

  saveUserSettingsNonDefaults() {
    if (!this.userSettings.page) {
      this.userSettings.page = { tableHeights: {}, closedTables: {} };
    } else {
      if (!this.userSettings.page.tableHeights) {
        this.userSettings.page.tableHeights = {};
      }

      if (!this.userSettings.page.closedTables) {
        this.userSettings.page.closedTables = {};
      }
    }

    if (this.table.isResizable) {
      this.userSettings.page.closedTables[this.table.tableType] = !this.table.isVisible;
      this.userSettings.page.tableHeights[this.table.tableType] = this.table.containerDivHeight;
    }

    this.userAppSettingManager.setSettingByKeys(this.userSettings, this.userSettingsKey);
  }

  invokeCommandOnRow(event: { row: LabEqItemRow; menuItem: string }) {
    if (!event) {
      return;
    }

    if (event.menuItem === MoreKeys.Delete) {
      this.deleteLabEqItemRow(event.row);
    } else if (event.menuItem === MoreKeys.Edit) {
      this.labeqService.createRateTableSelected(false);
      this.editLabEqItemRow(event.row);
    } else if (event.menuItem === MoreKeys.Duplicate) {
      this.duplicateLabEqItemRow(event.row);
    } else if (event.menuItem === MoreKeys.Up || event.menuItem === MoreKeys.Down) {
      const table = this.table;
      let index = table.items.indexOf(event.row);
      if (event.menuItem === MoreKeys.Up && index > 0) {
        table.selectedRow = table.items[index - 1];
      } else if (event.menuItem === MoreKeys.Down && index + 1 < table.items.length) {
        table.selectedRow = table.items[index + 1];
      }
    }
  }

  duplicateLabEqItemRow(rowToDuplicate: LabEqItemRow) {
    this.createLabEqItemRow('', rowToDuplicate);
    this.labeqService.createRateTableSelected(false);
  }

  deleteLabEqItemRow(row: LabEqItemRow) {
    if (row?.isNewItem) {
      // wait, it's a new item (never created in service) so nothing to do, actually
      this.removeItemRow(row);
      this.disableCreateButton = false;
    } else {
      if (this.deleteItem) {
        if (this.showConfirmDeleteDialog) {
          this.deleteConfirmModalData = row;
          this.showDeleteConfirmModalData();
        } else {
          this.removeItemRow(row);
          this.deleteItem.emit(row?.labEqItem.id);
        }
      }
    }
  }

  removeItemRow(item: LabEqItemRow) {
    const table = this.table;
    let index = table.items.indexOf(item);
    if (index >= 0) {
      if (item.isNewItem) {
        table.items.remove(item);
      } else {
        item.isDeleted = true;
      }

      table.items = table.items.filter((elem) => !elem.isDeleted);
      if (index >= table.items.length) {
        index = table.items.length - 1;
      }

      table.selectedRow = undefined;
      if (index >= 0) {
        table.selectedRow = table.items[index];
      }
    }

    this.table.refreshMoreMenuItems();
  }

  onTextEditChanged(event: { row: LabEqItemRow; fieldName: string; newValue: string }) {
    this.disableCreateButton = false;
    const row = event.row;
    const fieldName = event.fieldName;
    const table = this.table;
    const oldValue = row.labEqItem[fieldName];
    const newValue = event.newValue.trim();

    if ((row.hasCodeField && row.codeLogic.hasError) || row.nameLogic.hasError) {
      return;
    }

    row.labEqItem = { ...row.labEqItem };
    if (event.fieldName == FieldPath.nameof<LabEqItemRow>('code') && row.codeLogic.hasValue) {
      row.labEqItem.code = row.codeLogic.value;
    } else if (event.fieldName == FieldPath.nameof<LabEqItemRow>('name') && row.nameLogic.hasValue) {
      row.labEqItem.name = row.nameLogic.value;
    }

    // catch the case where user entered a name but did not enter a code
    if (table.hasCodeField && fieldName !== FieldPath.nameof<LabEqItemRow>('code') && newValue && !row.code.trim()) {
      row.codeLogic.errorCode = 'fieldIsRequired';
      this.disableCreateButton = true;
      return;
    }

    if (oldValue != newValue) {
      if (!row.isNewItem) {
        row.labEqItem.lastModified = new Date();
        if (this.updateItem) {
          this.updateItem.emit(row.labEqItem);
        }
      } else if (newValue) {
        row.isNewItem = false;
        row.labEqItem.lastModified = new Date();
        this.table.refreshMoreMenuItems();

        if (!row.id) {
          row.id = FieldUtils.createGuidString();
        }

        if (this.createItem) {
          this.createItem.emit(row.labEqItem);
        }
      }
    }
    let isNewItem = table.items.find((i) => i.isNewItem);
    if (isNewItem) {
      this.disableCreateButton = true;
    } else {
      this.disableCreateButton = false;
    }
  }

  disableTableCreateButton(isErrorExists: boolean) {
    if (isErrorExists) {
      this.disableCreateButton = true;
    } else if (!isErrorExists) {
      this.disableCreateButton = false;
    }
  }

  generateDefaultValue(deafultValue: string, fieldName: string): string {
    let temp: string;
    for (let i = 1; ; i++) {
      temp = `${deafultValue} ${i}`;
      if (fieldName === 'code') {
        if (!this.table.items.some((item) => item.code === temp)) {
          break;
        }
      } else if (fieldName === 'name') {
        if (!this.table.items.some((item) => item.name === temp)) {
          break;
        }
      }
    }
    return temp;
  }

  showDeleteConfirmModalData() {
    if (this.deleteConfirmModal) {
      this.confirmDeleteDialogData.validatorBlur = (logic): boolean => {
        logic.value = logic.value.trim();
        return true;
      };

      this.deleteConfirmModal.init(this.confirmDeleteDialogData);
      this.deleteConfirmModal.show();
    }
  }

  confirmOk() {
    if (this.deleteConfirmModalData) {
      this.deleteItem.emit(this.deleteConfirmModalData.id);
      this.removeItemRow(this.deleteConfirmModalData);
      this.deleteConfirmModalData = null;
    }
  }

  confirmCancel() {
    this.deleteConfirmModalData = null;
  }
}
