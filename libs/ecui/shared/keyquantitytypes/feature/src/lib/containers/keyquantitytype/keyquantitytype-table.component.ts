import { Component, OnInit, OnDestroy, AfterViewInit, AfterViewChecked } from "@angular/core";
import { TranslocoService } from "@ngneat/transloco";
import { DataType, FieldPath, FocusHelper, SimpleColumnInfo, TranslationLanguageChanged } from "@hcworkspace/ecui/utils-common";
import {
  SnackbarService,
  BreadcrumbItem,
  DropdownItem,
  MoreKeys,
  TableComponent,
  EmptyStateData,
  TableValidateInputField,
  TableGetRowInfo,
  FindState,
  FindCommandNames
} from "@hcworkspace/ecui/ui-common";
import { JsonPatch } from "@hcworkspace/ecui/twine-persist";
import { EditingKeyQuantityTypeRow } from "libs/ecui/shared/keyquantitytypes/feature/src/lib/editing-keyquantitytype-row";
import { KeyQuantityTypeService } from "libs/ecui/shared/keyquantitytypes/data-access/src/lib/services/keyquantitytype.service";
import { KeyQuantityTypeDto } from "libs/ecui/shared/keyquantitytypes/data-access/src/lib/models/dto/keyquantitytype";
import { KeyQuantityType } from "libs/ecui/shared/keyquantitytypes/data-access/src/lib/models/viewmodel/keyquantitytype";

@Component({
  selector: "twineworkspace-keyquantitytypetable",
  templateUrl: "./keyquantitytype-table.component.html",
  styleUrls: ["./keyquantitytype-table.component.scss"]
})
export class KeyQuantityTypeTableComponent implements OnInit, OnDestroy, AfterViewChecked {
  readonly breadcrumbItems: BreadcrumbItem[] = [];
  private translationLanguageChanged: TranslationLanguageChanged;
  private focusHelper = new FocusHelper();
  public emptyStateData: EmptyStateData;
  public tableGetRowInfo: TableGetRowInfo;
  public initialSortFieldName = "";
  public findState: FindState;

  keyQuantityTypesLoaded: boolean = false;
  keyQuantityTypeColumnInfos: SimpleColumnInfo[] = [];
  selectedKeyQuantityType: EditingKeyQuantityTypeRow;

  allKeyQuantityTypes: EditingKeyQuantityTypeRow[] = [];

  showSpace = false;

  moreMenuItems: DropdownItem[] = [];  
  validateInputField: TableValidateInputField;

  constructor(
      public keyQuantityTypeService: KeyQuantityTypeService,
      private readonly snackbarService: SnackbarService,
      private translation: TranslocoService
  ) {
      this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
      this.languageChanged();
      this.validateInputField = new TableValidateInputField();
      this.validateInputField.testChangedValue = (kqy: EditingKeyQuantityTypeRow, fieldName: string, newValue: any) => { return this.validateFieldChange(kqy, fieldName, newValue);};

      // if we need custom behavior
      this.tableGetRowInfo = new TableGetRowInfo();
      this.findState = new FindState(translation);
      this.initializeFindState(this.findState)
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
      this.keyQuantityTypeService.getAllKeyQuantityTypes().subscribe(dtos => {
          this.getAllSucceeded (dtos);
      });
  }

  getAllSucceeded(dtos: KeyQuantityTypeDto[]) {
      this.allKeyQuantityTypes = dtos.filter(dto => ! dto.isDeleted).map(dto => new EditingKeyQuantityTypeRow(KeyQuantityType.fromDto(dto)));
      // for some reason, Tim wants no row selected when we first open the page
      this.selectedKeyQuantityType = undefined; //this.allKeyQuantityTypes[0];
      this.keyQuantityTypesLoaded = true;
      this.setEmptyState(this.allKeyQuantityTypes.length === 0);
  }

  setEmptyState(turnOn: boolean) {
      if (turnOn) {
          this.emptyStateData = new EmptyStateData();
          this.emptyStateData.title = this.translate("noRowsTitle");
          this.emptyStateData.innerHtml = this.translate("noRowsText");
      } else {
          this.emptyStateData = undefined;
      }
  }

  ngOnDestroy(): void {
      this.translationLanguageChanged.destroy();
      this.snackbarService.clearEntry();
  }

  ngAfterViewChecked() {
      this.focusHelper.setFocusOnPendingId();
  }

  translate(key: string): string {
      return this.translation.translate("keyQuantityTypes." + key);
  }

  languageChanged() {
      this.setBreadcrumbs();
      this.createColumnInfos(); 
      this.loadMemberMoreMenuItems();   
  }

  loadMemberMoreMenuItems() {
      this.moreMenuItems.clear();

      let moreMenuItem = new DropdownItem(this.translation.translate("delete"));
      moreMenuItem.key = MoreKeys.Delete;
      moreMenuItem.icon = "delete";
      moreMenuItem.isSvgIcon = false;


      this.moreMenuItems.push(moreMenuItem);
  }  

  invokeCommandOnRow(event: { row: EditingKeyQuantityTypeRow, menuItem: string }) {
      if (event && event.menuItem === MoreKeys.Delete) {
          this.deleteKeyQuantityType(event.row)
      }
  }

  deleteKeyQuantityType(item: EditingKeyQuantityTypeRow) {

    if (item.isNewItem)
        this.deleteSucceeded(item);
    else {
        this.keyQuantityTypeService.delete(item.keyQuantityType.id).subscribe(uselessResult => {
            this.deleteSucceeded(item);
        },
        error => {
            this.deleteFailed(item, error);
        });
      }
  }

  deleteSucceeded(item: EditingKeyQuantityTypeRow) {
      let index = this.allKeyQuantityTypes.indexOf(item);
      item.keyQuantityType.isDeleted = true;
      this.allKeyQuantityTypes.remove(item);
      this.allKeyQuantityTypes = [...this.allKeyQuantityTypes];
      if (index >= this.allKeyQuantityTypes.length)
          index = this.allKeyQuantityTypes.length - 1;

      this.selectedKeyQuantityType = index >= 0 ? this.allKeyQuantityTypes[index] : undefined;

      this.setEmptyState(this.allKeyQuantityTypes.length === 0);
  }

  deleteFailed(item: EditingKeyQuantityTypeRow, error: any) {
      console.log("delete failed on " + item.id + ":  " + JSON.stringify(error));
  }

  createColumnInfos() {
      this.keyQuantityTypeColumnInfos = [
        this.createColumnInfo(FieldPath.nameof<EditingKeyQuantityTypeRow>("name"), this.translation.translate("name"), 60, DataType.String),
        this.createColumnInfo(FieldPath.nameof<EditingKeyQuantityTypeRow>("lastModified"), this.translate("keyQuantityTypesHeader.dateModified"), 30, DataType.Date),
        //this.createColumnInfo(FieldPath.nameof<EditingKeyQuantityTypeRow>("id"), "ID", 30, DataType.String),
      ];

      this.initialSortFieldName = this.keyQuantityTypeColumnInfos[0].fieldName;
  }

  private createColumnInfo(
      fieldName: string,
      label: string,
      width: number,
      dataType: DataType,
      format?: string,
      valueToTextMap?: any,
      displayAsIcon?: boolean
  ): SimpleColumnInfo {
      const align = dataType === DataType.Number ? "right" : "left";
      const columnInfo = new SimpleColumnInfo(fieldName, label, dataType, width, align, format);

      columnInfo.label = label;
      columnInfo.valueToTextMap = valueToTextMap;
      columnInfo.displayAsIcon = displayAsIcon;
      columnInfo.maxLengthOrValue = KeyQuantityTypeDto.constraints.name.maxLength;
      return columnInfo;
  }

  onRowClick(event: {row: EditingKeyQuantityTypeRow, textInputFieldName: string} ) {
      this.selectedKeyQuantityType = event.row;
  }

  onNonRowClick() {
    this.selectedKeyQuantityType = undefined;
}

  createKeyQuantityType() {
      let newKeyQuantityType = new EditingKeyQuantityTypeRow(new KeyQuantityType(), true);
      this.allKeyQuantityTypes = [...this.allKeyQuantityTypes, newKeyQuantityType];

      this.selectedKeyQuantityType = newKeyQuantityType;
      this.focusHelper.requestFocusOnId(TableComponent.getTextInputId(this.selectedKeyQuantityType.id, 0));   
      
      this.setEmptyState(this.allKeyQuantityTypes.length === 0);
  }

  validateFieldChange(row: EditingKeyQuantityTypeRow, fieldName: string, newValue: string): { errorCode: string, errorArgs: object } {
    const value = newValue.trim();
    const error = { errorCode: "", errorArgs: {} };
    const rows = this.allKeyQuantityTypes;
    const isKeyFieldName = fieldName == FieldPath.nameof<EditingKeyQuantityTypeRow>("name");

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

  onTextEditChanged(event: { row: EditingKeyQuantityTypeRow, fieldName: string, newValue: string }) {
      const editKeyQuantityType = event.row;
      const fieldName = event.fieldName;
      const oldValue = editKeyQuantityType.keyQuantityType[fieldName];
      const newValue = event.newValue.trim();

      editKeyQuantityType.keyQuantityType[fieldName] = newValue;
      if (oldValue != newValue) {
          if ( ! editKeyQuantityType.isNewItem) {
              this.updateField(editKeyQuantityType.keyQuantityType, fieldName, newValue);
          } else if (newValue) {
              this.addRecord(editKeyQuantityType.keyQuantityType);
          }
      }
  }

  updateField(keyQuantityType: KeyQuantityType, fieldName: string, newValue: string) {
    const patch = new JsonPatch();
    patch.replace(fieldName, newValue);
    this.keyQuantityTypeService.update(keyQuantityType.id, patch).subscribe(result => {
        if (result) {
            // copy back the various modified fields like createdBy and dates
            Object.assign(keyQuantityType, result);
        }
    });
  }

  addRecord(keyQuantityType: KeyQuantityType) {
    this.keyQuantityTypeService.add(keyQuantityType).subscribe(result => {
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
          BreadcrumbItem.createRouteItem(this.translation.translate("keyQuantityTypes.breadcrumbTitle"), "/libraries/cost")
      );
      this.breadcrumbItems.push(
          BreadcrumbItem.createLabelItem(this.translation.translate("keyQuantityTypes.breadcrumbTableName"))
      );
  }
}
