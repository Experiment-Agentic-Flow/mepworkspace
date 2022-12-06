import { TranslocoService } from "@ngneat/transloco";
import { SimpleColumnInfo } from "../../../../../../utils-common/src";
import { LabEqItemRow } from "./labeqitemrow";
import {
    FindState,
    DropdownItem,
    EmptyStateData,
    MoreKeys,
    SnackbarService
} from "@hcworkspace/ecui/ui-common"
import { FieldPath } from "@hcworkspace/ecui/utils-common";

export enum TableId {
    databases = "databases",
    trades = "trades",
    rateTables = "rateTables",
    crews = "crews",
    blends = "blends"
}

export class LabEqDbTableDefinition {
    static resizableDivHeightDefault = "260px";
    id: TableId;
    title: string;
    titleForCreate: string;
    titleForEdit: string;
    items: LabEqItemRow[];
    findState: FindState;
    columns: string[];
    columnInfos: SimpleColumnInfo[];
    moreMenuItems: DropdownItem[] = [];
    emptyStateData: EmptyStateData;
  
    initialSortFieldName: string;
    hasCodeField: boolean;
    isVisible = true;
    isResizable: boolean;
    containerDivHeight: string;
    containerDivId: string;
    containerDiv: HTMLElement;
  
    selectedId?: string;
    isLoading = false;
  
    get selectedRow(): LabEqItemRow {
      return this.items.firstOrDefault(item => item.id == this.selectedId);
    }
  
    set selectedRow(value: LabEqItemRow) {
      this.selectedId = value ? value.id : undefined;
    }
  
  
    constructor(tableId: TableId, columnInfos: SimpleColumnInfo[], private translation: TranslocoService, snackbarService: SnackbarService) {
      this.id = tableId;
      this.isResizable = tableId !== TableId.databases;
      this.containerDivId = tableId + "-table-div-container";
      this.containerDivHeight = this.isResizable ? LabEqDbTableDefinition.resizableDivHeightDefault : "900px";
      this.items = [];
      this.initializeTitles();
      this.findState = new FindState(translation, snackbarService);
      this.columnInfos = columnInfos;
      this.columns = columnInfos.map(ci => ci.fieldName);
      this.columns.pop(); // remove the lastModified column
      this.hasCodeField = this.columnInfos.any(ci => ci.fieldName == FieldPath.nameof<LabEqItemRow>("code"));
      this.initialSortFieldName = columnInfos[0].fieldName;
      this.initializeFindState(this.findState);
      this.initializeEmptyState();
    }
  
    initializeEmptyState() {
      this.emptyStateData = new EmptyStateData();
      this.emptyStateData.icon = "empty-variable-member.svg";
      this.emptyStateData.title = this.translation.translate("labeq." + this.id + ".emptyStateNoRowsTitle"); 
      this.emptyStateData.innerHtml = this.translation.translate("labeq." + this.id + ".emptyStateNoRowsText");
    }
  
    initializeTitles() {
      this.title = this.translation.translate("labeq." + this.id + ".title");
      this.titleForCreate = this.translation.translate("labeq." + this.id + ".titleForCreate");
      this.titleForEdit = this.translation.translate("labeq." + this.id + ".titleForEdit");
    }
  
    languageChanged() {
      this.columnInfos.forEach(ci => ci.fieldDisplayName = this.translation.translate(ci.fieldName));
      this.columnInfos = [...this.columnInfos];
      this.initializeEmptyState();
      this.initializeTitles();
      this.findState.languageChanged();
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
        this.columns.forEach(fieldName => text += this.items[rowIndex][fieldName] + "\n");
  
        return text;
      };
  
      findState.textWasFound = (rowIndex: number, columnIndex: number) => {
        this.selectedRow = this.items[rowIndex];
        this.refreshMoreMenuItems();
      };
    }
  }