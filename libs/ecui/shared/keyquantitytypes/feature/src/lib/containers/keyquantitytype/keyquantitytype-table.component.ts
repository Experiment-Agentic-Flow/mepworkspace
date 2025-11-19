import { Component, OnInit, OnDestroy, AfterViewInit, AfterViewChecked } from "@angular/core";
import { TranslocoService, TranslocoDirective } from "@jsverse/transloco";
import { FieldPath, FocusHelper, TranslationLanguageChanged } from "@hcworkspace/ecui/utils-common";
import { DataType, SimpleColumnInfo } from "@hcworkspace/ecui/utils-common-model";

import {
  SnackbarService,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
  BreadcrumbItem,
  DropdownItem,
  MoreKeys,
  TableComponent,
  EmptyStateData,
  TableValidateInputField,
  TableGetRowInfo,
  FindState,
  FindCommandNames,
  TitleBarService,
  TitleBarMode,
  ComboTitleComponent,
  SpinnerComponent
} from "@hcworkspace/ecui/ui-common";
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { KeyQuantityTypeService, KeyQuantityTypeDto, KeyQuantityType} from "@hcworkspace/ecui/shared/keyquantitytypes/data-access";
import { KeyQuantityTypeRow } from "../../editing-keyquantitytype-row";
import { Subject, takeUntil } from "rxjs";
import { NgIf } from "@angular/common";

@Component({
  selector: "twineworkspace-keyquantitytypetable",
  templateUrl: "./keyquantitytype-table.component.html",
  styleUrls: ["./keyquantitytype-table.component.scss"],
  imports: [TranslocoDirective, NgIf, ComboTitleComponent, TableComponent, SpinnerComponent]
})
export class KeyQuantityTypeTableComponent implements OnInit, OnDestroy, AfterViewChecked {
  private unsubscribe = new Subject<void>();  
  readonly breadcrumbItems: BreadcrumbItem[] = [];
  private translationLanguageChanged: TranslationLanguageChanged;
  private focusHelper = new FocusHelper();
  public emptyStateData: EmptyStateData;
  public tableGetRowInfo: TableGetRowInfo;
  public initialSortFieldName = "";
  public findState: FindState;
  public textInputFieldNames = [FieldPath.nameof<KeyQuantityTypeRow>("name")];
  keyQuantityTypesLoaded: boolean = false;
  keyQuantityTypesLoadError: boolean = false;
  keyQuantityTypeColumnInfos: SimpleColumnInfo[] = [];
  selectedKeyQuantityType: KeyQuantityTypeRow;
  disableCreateButton: boolean;
  
  allKeyQuantityTypes: KeyQuantityTypeRow[] = [];

  showSpace = false;
  showTitleInTitleBar = true;

  moreMenuItems: DropdownItem[] = [];  
  validateInputField: TableValidateInputField;

  constructor(
      public keyQuantityTypeService: KeyQuantityTypeService,
      private readonly snackbarService: SnackbarService,
      private titleBarService: TitleBarService,
      private translation: TranslocoService
  ) {
      this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
      this.languageChanged();
      this.validateInputField = new TableValidateInputField();
      this.validateInputField.testChangedValue = (kqy: KeyQuantityTypeRow, fieldName: string, newValue: any) => { return this.validateFieldChange(kqy, fieldName, newValue);};

      // if we need custom behavior
      this.tableGetRowInfo = new TableGetRowInfo();
      this.findState = new FindState(translation);
      this.initializeFindState(this.findState);
      this.initializeEmptyState();
      this.setupTitleBarItem();
  }

  initializeFindState(findState: FindState) {
      findState.getRowCount = () => { 
          return this.allKeyQuantityTypes.length;
      };

      findState.getColumnCount = () => { 
          return 1;
      };

      findState.getFindStartAt = () => {
          if ( ! this.selectedKeyQuantityType)
            return undefined;

          const rowIndex = this.allKeyQuantityTypes.indexOf(this.selectedKeyQuantityType); 
          return { rowIndex: rowIndex, columnIndex: 0 };
      };

      findState.getCellTextAt = (rowIndex: number, columnIndex: number) => { 
        if ( ! this.allKeyQuantityTypes[rowIndex])
          return "";

        return this.allKeyQuantityTypes[rowIndex].name; 
      };

      findState.textWasFound = (rowIndex: number, columnIndex: number) => { 
          this.selectedKeyQuantityType = this.allKeyQuantityTypes[rowIndex]; 
      };
  }

  ngOnInit() {
      this.keyQuantityTypeService.getAllKeyQuantityTypes().pipe(takeUntil(this.unsubscribe)).subscribe(dtos => {
          this.getAllSucceeded (dtos);
      }, error => {
          this.getAllFailed(error);
      });
  }

  getAllSucceeded(dtos: KeyQuantityTypeDto[]) {
      this.allKeyQuantityTypes = dtos.filter(dto => ! dto.isDeleted).map(dto => new KeyQuantityTypeRow(KeyQuantityType.fromDto(dto)));
      // for some reason, Tim wants no row selected when we first open the page
      this.selectedKeyQuantityType = undefined; //this.allKeyQuantityTypes[0];
      this.keyQuantityTypesLoaded = true;
      this.initializeEmptyState();
    }

  getAllFailed(error) {
    const localizationMessage = this.translate("loadFailed");
    this.showSnackbar(localizationMessage, SnackbarEntryMessageType.Error);
    this.keyQuantityTypesLoadError = true;
    this.disableTableCreateButton(true);
    this.initializeEmptyState(error);
  }

  initializeEmptyState(error?: {error: string, status: number}) {
      this.emptyStateData = new EmptyStateData();
      if (this.keyQuantityTypesLoadError) {
          this.emptyStateData.title = this.translate("emptyStateLoadErrorTitle");
          const errorText = error ? (error.error ? error.error : (error.status ? error.status.toString() : "")) : "";
          this.emptyStateData.innerHtml = this.translate("emptyStateLoadErrorText", { errorText: errorText });
          this.emptyStateData.icon = "sad-faces.svg";
      } else if (this.keyQuantityTypesLoaded) {
          this.emptyStateData.title = this.translate("emptyStateNoRowsTitle");
          this.emptyStateData.innerHtml = this.translate("emptyStateNoRowsText");
      } else {
          this.emptyStateData.title = this.translate("emptyStateLoadingTitle");
          this.emptyStateData.innerHtml = this.translate("emptyStateLoadingText");
          this.emptyStateData.icon = EmptyStateData.noIcon;
      }
  }

  ngOnDestroy(): void {
      this.translationLanguageChanged.destroy();
      this.snackbarService.clearEntry();
      this.titleBarService.clear();
      this.unsubscribe.next();
      this.unsubscribe.complete();      
  }

  ngAfterViewChecked() {
      this.focusHelper.setFocusOnPendingId();
  }

  translate(key: string, optionalParams?: object): string {
    return this.translation.translate("keyQuantityTypes." + key, optionalParams);
  }


  setupTitleBarItem() {
    if (this.showTitleInTitleBar) {
      const title = this.translation.translate("keyQuantityTypes.title");
      this.titleBarService.titleBarMode = TitleBarMode.Name;
      this.titleBarService.setTitleBarItem({name: title, id: ""});
    }
  }

  languageChanged() {
      this.setBreadcrumbs();
      this.createColumnInfos(); 
      this.loadMemberMoreMenuItems();  
      this.initializeEmptyState();
      this.setupTitleBarItem();
  }

  loadMemberMoreMenuItems() {
      this.moreMenuItems.clear();

      let moreMenuItem = new DropdownItem(this.translation.translate("delete"));
      moreMenuItem.key = MoreKeys.Delete;
      moreMenuItem.icon = "delete";
      moreMenuItem.isSvgIcon = false;


      this.moreMenuItems.push(moreMenuItem);
  }  

  invokeCommandOnRow(event: { row: KeyQuantityTypeRow, menuItem: string }) {
      if (event && event.menuItem === MoreKeys.Delete) {
          this.deleteKeyQuantityType(event.row)
      }
  }

  deleteKeyQuantityType(item: KeyQuantityTypeRow) {

    if (item.isNewItem)
        this.deleteSucceeded(item);
    else {
        this.keyQuantityTypeService.delete(item.keyQuantityType.id).pipe(takeUntil(this.unsubscribe)).subscribe(uselessResult => {
            this.deleteSucceeded(item);
        },
        error => {
            this.deleteFailed(item, error);
        });
      }
  }

  deleteSucceeded(item: KeyQuantityTypeRow) {
      let index = this.allKeyQuantityTypes.indexOf(item);
      item.keyQuantityType.isDeleted = true;
      this.allKeyQuantityTypes.remove(item);
      this.allKeyQuantityTypes = [...this.allKeyQuantityTypes];
      if (index >= this.allKeyQuantityTypes.length)
          index = this.allKeyQuantityTypes.length - 1;

      this.selectedKeyQuantityType = index >= 0 ? this.allKeyQuantityTypes[index] : undefined;
  }

  deleteFailed(item: KeyQuantityTypeRow, error: any) {
      console.log("delete failed on " + item.id + ":  " + JSON.stringify(error));
  }

  createColumnInfos() {
      this.keyQuantityTypeColumnInfos = [
        // plus one maxlength so we can validate long names
        this.createColumnInfo(FieldPath.nameof<KeyQuantityTypeRow>("name"), this.translate("keyQuantityTypesHeader.keyQuantityType"), 60, DataType.String, KeyQuantityTypeDto.constraints.name.maxLength+1),
        this.createColumnInfo(FieldPath.nameof<KeyQuantityTypeRow>("lastModified"), this.translate("keyQuantityTypesHeader.dateModified"), 30, DataType.Date),
        //this.createColumnInfo(FieldPath.nameof<KeyQuantityTypeTableRow>("id"), "ID", 30, DataType.String),
      ];

      this.initialSortFieldName = this.keyQuantityTypeColumnInfos[0].fieldName;
  }

  private createColumnInfo(
      fieldName: string,
      label: string,
      width: number,
      dataType: DataType,
      maxLength?: number
  ): SimpleColumnInfo {
      const align = dataType === DataType.Number ? "right" : "left";
      const columnInfo = new SimpleColumnInfo(fieldName, label, dataType, width, align);

      columnInfo.label = label;
      columnInfo.maxLengthOrValue = maxLength;
      return columnInfo;
  }

  onRowClick(event: {row: KeyQuantityTypeRow, textInputFieldName: string} ) {
      this.selectedKeyQuantityType = event.row;
  }

  onNonRowClick() {
    this.selectedKeyQuantityType = undefined;
  }

  createKeyQuantityType() {
      let newKeyQuantityType = new KeyQuantityTypeRow(new KeyQuantityType(), true);
      this.allKeyQuantityTypes = [...this.allKeyQuantityTypes, newKeyQuantityType];

      this.selectedKeyQuantityType = newKeyQuantityType;
      this.focusHelper.requestFocusOnId(TableComponent.getTextInputId(this.selectedKeyQuantityType.id, 0));   
  }

  validateFieldChange(row: KeyQuantityTypeRow, fieldName: string, newValue: string): { errorCode: string, errorArgs: object } {
    const value = newValue.trim();
    const error = { errorCode: "", errorArgs: {} };
    const rows = this.allKeyQuantityTypes;
    const isKeyFieldName = fieldName == FieldPath.nameof<KeyQuantityTypeRow>("name");

    if (isKeyFieldName) {
      if ( ! value) {
      if ( ! row.isNewItem)
        error.errorCode = "fieldIsRequired";
    } else {
        const dupValue = rows.firstOrDefault(kqt => kqt != row && kqt.keyQuantityType[fieldName] === value);
      
        if (dupValue) {
        error.errorCode = "nameAlreadyExists2";
        }
      }
    }

    return error;
  }

  onTextEditChanged(event: { row: KeyQuantityTypeRow, fieldName: string, newValue: string }) {
      const keyQuantityTypeRow = event.row;
      const fieldName = event.fieldName;
      const oldValue = keyQuantityTypeRow.keyQuantityType[fieldName];
      const newValue = event.newValue.trim();

      keyQuantityTypeRow.keyQuantityType[fieldName] = newValue;
      if (oldValue != newValue) {
          if ( ! keyQuantityTypeRow.isNewItem) {
              this.updateFieldToService(keyQuantityTypeRow.keyQuantityType, fieldName, newValue);
          } else if (newValue) {
              this.addRecordToService(keyQuantityTypeRow.keyQuantityType);
          }
      }
  }

  updateFieldToService(keyQuantityType: KeyQuantityType, fieldName: string, newValue: string) {
    const patch = new JsonPatch();
    patch.replace(fieldName, newValue);
    this.keyQuantityTypeService.update(keyQuantityType.id, patch).pipe(takeUntil(this.unsubscribe)).subscribe(result => {
        if (result) {
            // copy back the various modified fields like createdBy and dates
            Object.assign(keyQuantityType, result);
        }
    });
  }

  addRecordToService(keyQuantityType: KeyQuantityType) {
    this.keyQuantityTypeService.add(keyQuantityType).pipe(takeUntil(this.unsubscribe)).subscribe(result => {
      if (result) {
        this.selectedKeyQuantityType.isNewItem = false;
        // copy back the various modified fields like createdBy and dates
        Object.assign(this.selectedKeyQuantityType.keyQuantityType, result);
      }
    });
  }

  setBreadcrumbs() {
      this.breadcrumbItems.clear();
      this.breadcrumbItems.push(
          BreadcrumbItem.createRouteItem(this.translation.translate("keyQuantityTypes.breadcrumbTitle"), "/libraries/system-tables")
      );
      this.breadcrumbItems.push(
          BreadcrumbItem.createLabelItem(this.translation.translate("keyQuantityTypes.breadcrumbTableName"))
      );
  }

  disableTableCreateButton(isErrorExists: boolean) {
    if (isErrorExists) {
      this.disableCreateButton = true;
    } else if (!isErrorExists) {
      this.disableCreateButton = false;
    }
  }

  showSnackbar(
    message: string,
    messageType = SnackbarEntryMessageType.Success,
    actionType = SnackbarEntryActionType.None,
    data?: any,
    action?: any
  ) {
    if (data && actionType !== SnackbarEntryActionType.None) {
      this.snackbarService.show('cost-types', messageType, message, actionType, (data) => action(data), data);
    } else {
      this.snackbarService.show('cost-types', messageType, message, actionType);
    }
  }  
}
