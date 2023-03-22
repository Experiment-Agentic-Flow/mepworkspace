import { TranslocoService } from "@ngneat/transloco";
import { LabEqItemRow } from "./labeqitemrow";
import {
  FindState,
  DropdownItem,
  EmptyStateData,
  MoreKeys,
  SnackbarService
} from "@hcworkspace/ecui/ui-common"
import { FieldPath, SimpleColumnInfo } from "@hcworkspace/ecui/utils-common";

export enum TableType {
  databases = "databases",
  trades = "trades",
  pieces = "pieces",
  rateTables = "rateTables",
  crews = "crews",
  fleets = "fleets",
  blends = "blends"
}

export class LabEqDbTableDefinition {
  static resizableDivHeightDefault = "260px";
  tableType: TableType;
  title: string;
  titleForCreate: string;
  titleForEdit: string;
  items: LabEqItemRow[];
  findState: FindState;
  columnInfos: SimpleColumnInfo[];
  moreMenuItems: DropdownItem[] = [];
  emptyStateData: EmptyStateData;
  textInputFieldNames: string[] = [];

  initialSortFieldName: string;
  hasCodeField: boolean;
  isVisible = true;
  isResizable: boolean;
  containerDivHeight: string;
  containerDivId: string;
  containerDiv: HTMLElement;

  selectedRow?: LabEqItemRow;
  isLoading = false;
  isEquipment = false;

  get selectedId (): string {
    return this.selectedRow ? this.selectedRow.id : undefined;
  }

  set selectedId(value: string) {
    this.selectedRow = this.items.firstOrDefault(item => item.id === value);
  }

  constructor(tableType: TableType, private translation: TranslocoService, snackbarService: SnackbarService) {
    this.tableType = tableType;
    this.isResizable = tableType !== TableType.databases;
    this.containerDivId = tableType + "-table-div-container";
    this.containerDivHeight = this.isResizable ? LabEqDbTableDefinition.resizableDivHeightDefault : "900px";
    this.items = [];
    this.initializeTitles();
    this.findState = new FindState(translation, snackbarService);
    this.columnInfos = this.createTableColumnInfos();    
    /*
    this.columns = columnInfos.map(ci => ci.fieldName);
    this.columns.pop(); // remove the lastModified column
    */
    this.hasCodeField = this.columnInfos.any(ci => ci.fieldName == FieldPath.nameof<LabEqItemRow>("code"));
    this.initialSortFieldName = this.columnInfos[0].fieldName;
    if (this.hasCodeField)
      this.textInputFieldNames = [FieldPath.nameof<LabEqItemRow>("code"), FieldPath.nameof<LabEqItemRow>("name")];
    else if(this.tableType !== TableType.rateTables)
      this.textInputFieldNames = [FieldPath.nameof<LabEqItemRow>("name")];
    
    if (this.tableType === TableType.crews || this.tableType === TableType.databases) {
      this.textInputFieldNames = [];
    }
    this.initializeFindState(this.findState);
    this.initializeEmptyState();

    this.loadMemberMoreMenuItems();      
  }

  initializeEmptyState() {
    let prefix = "labeq." + this.tableType;
    if (this.tableType == TableType.databases)
      prefix += (this.isEquipment ? ".equipment" : ".labor");
      
    this.emptyStateData = new EmptyStateData();
    this.emptyStateData.icon = "empty-variable-member.svg";
    this.emptyStateData.title = this.translation.translate(prefix + ".emptyStateNoRowsTitle");
    this.emptyStateData.innerHtml = this.translation.translate(prefix + ".emptyStateNoRowsText");
  }

  initializeTitles() {
    let prefix = "labeq." + this.tableType;
    if (this.tableType == TableType.databases)
      prefix += (this.isEquipment ? ".equipment" : ".labor");
    this.title = this.translation.translate(prefix + ".title");
    this.titleForCreate = this.translation.translate(prefix + ".titleForCreate");
    this.titleForEdit = this.translation.translate(prefix + ".titleForEdit");
  }

  languageChanged() {
    this.columnInfos.forEach(ci => ci.fieldDisplayName = this.translation.translate(ci.fieldName));
    this.columnInfos = [...this.columnInfos];

    this.loadMemberMoreMenuItems();
    this.moreMenuItems = [...this.moreMenuItems];

    this.initializeEmptyState();
    this.initializeTitles();
    this.findState.languageChanged();
  }

  loadMemberMoreMenuItems() {
    this.moreMenuItems.clear();

    let moreMenuItem = new DropdownItem(this.translation.translate("delete"));
    moreMenuItem.key = MoreKeys.Delete;
    moreMenuItem.icon = "delete";
    moreMenuItem.isSvgIcon = false;
    this.moreMenuItems.push(moreMenuItem);

    // MEPTW-4614
    // moreMenuItem = new DropdownItem(this.translation.translate("duplicate"));
    // moreMenuItem.key = MoreKeys.Duplicate;
    // moreMenuItem.icon = "content_copy";
    // moreMenuItem.isSvgIcon = false;
    // this.moreMenuItems.push(moreMenuItem);

    if (this.tableType != TableType.trades) {
      moreMenuItem = new DropdownItem(this.translation.translate("edit"));
      moreMenuItem.key = MoreKeys.Edit;
      moreMenuItem.icon = "edit";
      moreMenuItem.isSvgIcon = false;
      this.moreMenuItems.push(moreMenuItem);
    }
  }       

  refreshMoreMenuItems() {
    const row = this.selectedRow;
    this.moreMenuItems.forEach(item => {
      if (item.key === MoreKeys.Edit || item.key === MoreKeys.Duplicate)
        item.disabled = !row || row.isNewItem;
      else if (item.key === MoreKeys.Delete)
        item.disabled = !row;
    });
  }

  initializeFindState(findState: FindState) {
    findState.getRowCount = () => {
      return this.items.length;
    };

    findState.getColumnCount = () => {
      // we select only rows, not cells
      return 1;
    };

    findState.getFindStartAt = () => {
      if (!this.selectedId)
        return undefined;

      const selectedItem = this.items.firstOrDefault(item => item.id === this.selectedId);
      const rowIndex = selectedItem ? this.items.indexOf(selectedItem) : 0;
      return { rowIndex: rowIndex, columnIndex: 0 };
    };

    findState.getCellTextAt = (rowIndex: number, columnIndex: number) => {
      let text = "";
      this.columnInfos.forEach(ci => text += this.items[rowIndex][ci.fieldName] + "\n");

      return text;
    };

    findState.textWasFound = (rowIndex: number, columnIndex: number) => {
      this.selectedRow = this.items[rowIndex];
      this.refreshMoreMenuItems();
    };
  }

  createTableColumnInfos(): SimpleColumnInfo[]  {
    const codeLabel = this.translation.translate("code");
    const nameLabel = this.translation.translate("name");
    const lastModifiedLabel = this.translation.translate("lastModified");
    return LabEqItemRow.createTableColumnInfos(this.tableType, codeLabel, nameLabel, lastModifiedLabel);  
  }  
}