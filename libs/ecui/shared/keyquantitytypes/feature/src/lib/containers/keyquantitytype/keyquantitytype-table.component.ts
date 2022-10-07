import { Component, OnInit, OnDestroy } from "@angular/core";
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
export class KeyQuantityTypeTableComponent implements OnInit, OnDestroy {
  readonly breadcrumbItems: BreadcrumbItem[] = [];
  private translationLanguageChanged: TranslationLanguageChanged;
  private focusHelper = new FocusHelper();
  public emptyStateData: EmptyStateData;
  public tableGetRowInfo: TableGetRowInfo;
  public initialSortFieldName = "";
  public findState: FindState;

  keyQuantityTypesLoaded: boolean = false;
  keyQuantityTypeColumnInfos: SimpleColumnInfo[] = [this.createColumnInfo(FieldPath.nameof<EditingKeyQuantityTypeRow>("name"), "keyQuantityType", 60, DataType.String)];

  selectedKeyQuantityType: EditingKeyQuantityTypeRow;

  allKeyQuantityTypes: EditingKeyQuantityTypeRow[] = [];

  showSpace = false;

  moreMenuItems: DropdownItem[] = [];  
  validateInputField: TableValidateInputField;

  constructor(
      public keyQuantityTypeService: KeyQuantityTypeService,
      private readonly _snackbarService: SnackbarService,
      private translation: TranslocoService
  ) {
      this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
      this.languageChanged();
      this.validateInputField = new TableValidateInputField();
      this.validateInputField.testChangedValue = (kqy: EditingKeyQuantityTypeRow, fieldName: string, newValue: any) => { return this.validateName(kqy, newValue)};

      // if we need custom behavior
      this.tableGetRowInfo = new TableGetRowInfo();
      this.findState = new FindState();
      //this.findState.executeCommand = (cmdName) => { this.executeFindCommand(cmdName);}
      this.findState.getRowCount = () => { return this.allKeyQuantityTypes.length;}
      this.findState.getColumnCount = () => { return 1;}
      this.findState.getFindStartAt = () => { return { rowIndex: this.selectedKeyQuantityType ? this.allKeyQuantityTypes.indexOf(this.selectedKeyQuantityType) : 0, columnIndex: 0 };}
      this.findState.getCellTextAt = (rowIndex: number, columnIndex: number) => { return this.allKeyQuantityTypes[rowIndex]?.name ?? ""; }
      this.findState.textWasFoundAt = (rowIndex: number, columnIndex: number) => { this.selectedKeyQuantityType = this.allKeyQuantityTypes[rowIndex]; }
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
      this._snackbarService.clearEntry();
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
        this.createColumnInfo(FieldPath.nameof<EditingKeyQuantityTypeRow>("name"), this.translate("keyQuantityTypesHeader.keyQuantityType"), 60, DataType.String),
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


  onRowClick(event: EditingKeyQuantityTypeRow ) {
      this.selectedKeyQuantityType = event;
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

  validateName(row: EditingKeyQuantityTypeRow, newValue: string): { errorCode: string, errorArgs: object } {
    const name = newValue.trim();
    const error = { errorCode: "", errorArgs: {} };
    const rows = this.allKeyQuantityTypes;

    if ( ! name) {
      if ( ! row.isNewItem)
        error.errorCode = "fieldIsRequired";
    } else {
      const dupName = rows.firstOrDefault(kqt => kqt != row && kqt.keyQuantityType.name === name);
      
      if (dupName) {
        error.errorCode = "nameAlreadyExists2";
      }
    }

    return error;
  }

  onTextEditChanged(event: { rowIndex: number, newValue: string }) {
      const editKeyQuantityType = this.allKeyQuantityTypes[event.rowIndex];
      const oldValue = editKeyQuantityType.keyQuantityType.name;
      const newValue = event.newValue.trim();

      editKeyQuantityType.keyQuantityType.name = newValue;
      if (oldValue != newValue) {
          if ( ! editKeyQuantityType.isNewItem) {
              this.updateName(editKeyQuantityType.keyQuantityType, newValue);
          } else {
              this.addRecord(editKeyQuantityType.keyQuantityType);
          }
      }
  }

  updateName(keyQuantityType: KeyQuantityType, newName: string) {
    const patch = new JsonPatch();
    patch.replace("name", newName);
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
