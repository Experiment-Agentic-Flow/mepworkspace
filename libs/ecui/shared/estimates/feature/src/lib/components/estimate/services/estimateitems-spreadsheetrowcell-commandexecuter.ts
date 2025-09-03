import { take } from 'rxjs';
import {
    SnackbarService,
    ViewState,
    ModalAdapter,
    SnackbarEntryMessageType,
    SnackbarEntryActionType,
    ViewTableRowsChangedReason,
    UserAppSettingManager,
  } from '@hcworkspace/ecui/ui-common';
  import {
    FormatParse,
    RepositoryById,
    TrackableChangeAddRecord,
    UndoRedoStack
  } from '@hcworkspace/ecui/utils-common';
  import {
    ChangeMethod,
    ChangeType,
    ColumnInfo,
    DataType,
  } from '@hcworkspace/ecui/utils-common-model';
import { ViewInfoKeys } from '@hcworkspace/ecui/ui-common';
import { ViewRow, ViewGroupRow, ViewGroupEndRow } from '@hcworkspace/ecui/ui-common';
import { CommandState, ViewRec } from '@hcworkspace/ecui/ui-common';
import { ToolbarHelper } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import {
  SpreadsheetClipboard,
  SpreadsheetClipboardCell,
  SpreadsheetClipboardRow,
} from '@hcworkspace/ecui/ui-common';
import { EstimatingEntity } from '../../../data/TwineRec';
import { CostItem } from '../../../data/CostItem';
import {
  EstimateItem,
  EstimateItemGroupRow,
  EstimateItemParentFooter,
  EstimateItemParentHeader,
} from '../../../data/EstimateItem';
import { EstimateViewRecManager } from '../../../data/EstimateViewRecManager';
import { Estimate, LabEqRateTable } from '../../../data/Estimate';
import { EstimateDataSource } from '../../../data/EstimateDataSource';
import { TranslocoService } from '@jsverse/transloco';
import { RowCellCommandExecuter } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { CostCategory } from "@hcworkspace/ecui/shared/cost-library/data-access";
import { SpreadsheetRowCellCommandNames } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { ModifyCellsCommand } from './modify-cells-command';
import { CombineLikeItemsCommand } from './combine-like-items-command';
import { ModalAdapterIds } from '../../estimate/modal-adapter-ids';

export class EstimateItemsSpreadsheetRowCellCommandExecuter extends RowCellCommandExecuter {
  private readonly _modalAdapters: ModalAdapter[];
  parentItemId: string;
  private modifyCellsCommand: ModifyCellsCommand;
  private combineLikeItemCommand: CombineLikeItemsCommand;
  
  constructor(
    viewState: ViewState,
    clipboard: SpreadsheetClipboard,
    undoRedoStack: UndoRedoStack,
    snackbarService: SnackbarService,
    translation: TranslocoService,
    modalAdapters: ModalAdapter[],
    userAppSettingManager: UserAppSettingManager
  ) {
    super(
      'spreadsheetRowCell',
      SpreadsheetRowCellCommandNames,
      viewState,
      clipboard,
      undoRedoStack,
      snackbarService,
      translation,
      userAppSettingManager
    );
    this.viewState = viewState;
    this.clipboard = clipboard;
    this.snackbarService = snackbarService;
    this.translation = translation;
    this._modalAdapters = modalAdapters;

    this.combineLikeItemCommand = new CombineLikeItemsCommand(this.viewState, this.userAppSettingManager);
  }

  public executeFilldown(arg?: any): boolean {
    if (!this.queryFilldown(undefined)) {
      return false;
    }

    this.viewState.filldown((viewRec, value, fieldName) => this.transformForFilldown(viewRec, value, fieldName));

    return true;
  }

  public queryFilldown(state: CommandState, arg?: any): boolean {
    const allow = ! this.isReadOnlyEstimate() && this.viewState.queryFilldown(false);
    if (state) 
      state.isDisabled = !allow;

    return allow;
  }

  public deleteRows(rows: ViewRow[]): RepositoryById<ViewRec> {
    // RepositoryById: we can add the same item multiple times to RepositoryById and it we will only get added once
    const repository = new RepositoryById<ViewRec>();
    rows = rows.filter((row) => ViewRow.isDataItemRow(row));
    rows.forEach((row) => {
      const estimateItem = row.dataItem as EstimateItem;
      if (estimateItem.isCombinedTotalItem) {
        row.combinedLikeItems.forEach((viewRow) => {
          repository.add(viewRow.dataItem);
        });
      } else if (row.dataItem) {
        const viewRec = row.dataItem as ViewRec;

        if (row.dataItem instanceof EstimateItemParentHeader) {
          repository.add(viewRec);

          const estimateItemParentHeader = row.dataItem as EstimateItemParentHeader;

          // for assembly member items
          estimateItemParentHeader.childItems.forEach((ci) => {
            repository.add(ci);
          });

          if (estimateItemParentHeader.estimateItemParentFooter)
            repository.add(estimateItemParentHeader.estimateItemParentFooter);
        } else if (row.dataItem instanceof EstimateItemParentFooter) {
          // don't actually add this to the list of things to remove right now, we only
          // remove this if the header is removed, so we will let the removal of the header trigger the removal of the footer.
          // This would happen if the user selects, for example, the last member and the fotter and delets them.
          // In this case, we don't want to delete the footer, because the header is still existing
        } else if (!(row instanceof ViewGroupRow) && !(row instanceof ViewGroupEndRow)) {
          if (row.dataItem instanceof EstimateItem) {
            // regular estimate items
            repository.add(viewRec);
          }
        }
      }
    });
    return repository;
  }

  public executeDelete(arg?: any): boolean {
    //For multiselect, delete key is working when delete icon is in disabled state too
    //so checking condition in spreadsheet
    if (this.queryDelete(undefined, arg)) {
      const selection = this.viewState.getSelection();

      if (selection.isRowSelection) {
        const ids = [];
        const rows = this.viewState.getSelectedRows();
        const repository = this.deleteRows(rows);

        try {
          this.viewState.viewRecManager.batchChangeBegin(ChangeType.Delete, ChangeMethod.RowDelete);
          repository.forEach((viewRec) => {
            ids.push(viewRec.id);
            this.viewState.viewRecManager.rowWasDeleted(viewRec, ChangeMethod.RowDelete);
          });
        } finally {
          this.doBatchEndClipboardDelete(ChangeMethod.RowDelete);
        }

        this.viewState.removeGridRowsByIds(ids);
        //this.cleanupAfterDeleteOrCutRows(false, rows);
      } else {
        this.viewState.deleteSelection(this.transformForDelete);
      }
    }

    return true;
  }

  // wbs deletion is tricky, so we need a special routine to ensure the lowest wbsite of the hierachy is deleted.
  transformForDelete(viewRec: ViewRec, value: any, fieldName: string): { value: any; fieldName: string } {
    if (viewRec instanceof EstimateItem || viewRec instanceof EstimateItemParentHeader) {
      const item = viewRec as EstimateItem;
      const wbsItem = item.getLowestWbsAssignmentFromFieldName(fieldName);
      if (wbsItem) {
        // If it is a WBS column, delete the bottom level wbs because that is the only one that is actually assigned to the item.
        value = wbsItem.wbsType.unassignedWbsItem;
        fieldName = item.getLowestWbsItemsByCodeFieldName(fieldName);
        return { value: value, fieldName: fieldName };
      }
    }

    return undefined;
  }

  //  filldow is tricky, so we need a special routine to ensure the lowest wbsitem of the hierachy is filled down and
  // labEq data is kept valid
  transformForFilldown(viewRec: ViewRec, value: any, fieldName: string): { value: any; fieldName: string } {
    if (viewRec instanceof EstimateItem || viewRec instanceof EstimateItemParentHeader) {
      const item = viewRec as EstimateItem;
      const wifn = item.getWbsItemAndFieldName(fieldName);
      const cifn = item.getCostItemAndFieldName(fieldName);
      if (wifn) {
        const wbsItem = wifn.wbsItem;
        if (wbsItem) {
          // If it is a WBS column, filldown the bottom level wbs because that is the only one that is actually assigned to the item.
          value = wbsItem;
          fieldName = item.getLowestWbsItemsByCodeFieldName(fieldName);
          return { value: value, fieldName: fieldName };
        }
      } else if (cifn) {
        const costItem = cifn.costItem;
        if (CostItem.isLabEqFieldName(cifn.fieldName)) {
          if ( ! this.allowableLabEqValue(item.estimate, costItem, cifn.fieldName, value))
            value = "";

          return { value: value, fieldName: fieldName };
        }
      }
    }

    return undefined;
  }

  public queryDelete(state: CommandState, arg?: any): boolean {
    // initially disabled
    if (state) 
      state.isDisabled = true;

    if (this.isReadOnlyEstimate())
      return false;

    let canDelete = false;
    const selection = this.viewState.getSelection();
    if (selection.isRowSelection) {
      const rows = this.viewState.getSelectedRows().filter((row) => ViewRow.isDataItemRow(row));
      const deleteableRows = rows.filter((row) => {
        const estimateItem = row.dataItem;
        return estimateItem.isAssemblyHeader || estimateItem.isNormalItem || estimateItem.isCombinedTotalItem; 
      });

      canDelete = deleteableRows.length > 0;
    } else if (selection.isSingleCell) {
      const cells = this.viewState.getSelectedCellIndexes();
      // Select a cell and double click a row header then cells will be undef
      if (!cells || !cells.length || !cells[0]) {
        return canDelete;
      }

      // isSingleCell means cells.length === 1
      const row = this.viewState.viewTable.getRowByIndex(cells[0].rowIndex);
      const col = this.viewState.getColumnAtIndex(cells[0].colIndex);
      canDelete = this.cellCanBeDeleted(row, col);
    }

    if (state) 
      state.isDisabled = !canDelete;

    return canDelete;
  }

  cellCanBeDeleted(row: ViewRow, column: ColumnInfo): boolean {
    let canDelete = false;
    if (column && ViewRow.isDataItemRow(row) && row.dataItem instanceof EstimatingEntity) {
      canDelete = row.dataItem.fieldChangeAllowed(column.fieldName, ChangeMethod.CellDelete);
    }

    return canDelete;
  }


  public queryClipboardCut(state: CommandState, arg?: any): boolean {
    // initially disabled
    if (state) 
      state.isDisabled = true;

    if (this.isReadOnlyEstimate())
      return false;

    let canCut = false;
    const selection = this.viewState.getSelection();

    if (selection.isRowSelection) {
      if (state) {
        ToolbarHelper.updateRowOverrides(this.translation, state, selection.isSingleRowSelection);
      }

      const rows = this.viewState.getSelectedRows().filter((row) => ViewRow.isDataItemRow(row));
      if (selection.isSingleRowSelection) {
        canCut =
          rows.filter(
            (row) =>
              !(row.dataItem instanceof EstimateItemParentFooter) && !(row.dataItem instanceof EstimateItemGroupRow)
          ).length > 0;
      } else {
        canCut = rows.length > 0;
      }
    } else if (selection.isSingleCell) {
      const cells = this.viewState.getSelectedCellIndexes();
      // Select a cell and double click a row header then cells will be undef
      if (!cells || !cells.length || !cells[0]) return canCut;

      if (state) {
        ToolbarHelper.updateCellOverrides(this.translation, state, selection.isSingleCell);
      }

      const row = this.viewState.viewTable.getRowByIndex(cells[0].rowIndex);
      const col = this.viewState.getColumnAtIndex(cells[0].colIndex);
      canCut = this.cellCanBeCut(row, col);
    }

    if (state) 
      state.isDisabled = !canCut;

    return canCut;
  }

  cellCanBeCut(row: ViewRow, column: ColumnInfo): boolean {
    let canCut = false;
    if (column && ViewRow.isDataItemRow(row) && row.dataItem instanceof EstimatingEntity) {
      canCut = row.dataItem.fieldChangeAllowed(column.fieldName, ChangeMethod.CellDelete);
    }

    return canCut;
  }

  public executeClipboardCut(arg?: any): boolean {
    if ( ! this.queryClipboardCut(undefined, arg))
      return false;

    let actionCompleted = false;
    const selection = this.viewState.getSelection();

    if (selection.isRowSelection) {
      let rows = this.viewState.getSelectedRows().filter((row) => ViewRow.isDataItemRow(row));
      if (this.doClipboardCopyRows(this.clipboard, rows, true)) {
        const ids = [];
        rows = this.viewState.getSelectedRows();
        const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
        this.clipboard.isRowCut = true;
        const estimate = vrm.viewRecParent as Estimate;
        //take a backup of items list before removing records, to use them while pasting
        this.clipboard.estimateItems = [...estimate.estimateItems.getAll()];

        const repository = this.deleteRows(rows);
        actionCompleted = true;
        try {
          const changeMethod = ChangeMethod.RowCut;
          this.viewState.viewRecManager.batchChangeBegin(ChangeType.Delete, changeMethod);
          repository.forEach((viewRec) => {
            ids.push(viewRec.id);
            this.viewState.viewRecManager.rowWasDeleted(viewRec, changeMethod);
          });
        } finally {
          this.doBatchEndClipboardDelete(ChangeMethod.RowCut);
        }

        this.viewState.removeGridRowsByIds(ids);
      }
    } else if (selection.isSingleCell) {
      const cells = this.viewState.getSelectedCellIndexes();
      if (this.doClipboardCopyCells(this.clipboard, this.viewState, cells)) {
        actionCompleted = true;
        this.viewState.deleteSelection(this.transformForDelete);
      }
    }

    if (actionCompleted) {
      const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
      this.clipboard.viewRecParent = vrm.viewRecParent;
    }

    return actionCompleted;
  }

  public executeClipboardCopy(arg?: any): boolean {
    if ( ! this.queryClipboardCopy(undefined, arg))
      return false;

    let actionCompleted = false;
    try {
      const selection = this.viewState.getSelection();

      if (selection.isRowSelection) {
        const rows = this.viewState.getSelectedRows().filter((row) => ViewRow.isDataItemRow(row));
        actionCompleted = this.doClipboardCopyRows(this.clipboard, rows, false);
      } else if (selection.isCellOrCellsSelection) {
        const cells = this.viewState.getSelectedCellIndexes();
        actionCompleted = this.doClipboardCopyCells(this.clipboard, this.viewState, cells);
      }

      if (actionCompleted) {
        const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
        this.clipboard.viewRecParent = vrm.viewRecParent;
        this.viewState.setFocusOnGrid();        
      }
    } catch (ex) {
      console.log('executeClipboardCopy exception' + JSON.stringify(ex));
    }

    return actionCompleted;
  }

  public doClipboardCopyRows(clipboard: SpreadsheetClipboard, rows: ViewRow[], isCut: boolean): boolean {
    let actionCompleted = false;
    clipboard.clear();
    clipboard.isRowCut = isCut;

    rows = rows.filter((row) => ViewRow.isDataItemRow(row));
    if (rows.length) {
      try {
        this.clipboard.startClipboardChange();

        rows.forEach((row, index) => {
          // don't copy any grouping rows
          let copyThisRow = !(row instanceof ViewGroupRow || row instanceof ViewGroupEndRow);
          let entity = row.dataItem as EstimatingEntity;
          // wait, if we have an assemblyheader, we do copy that
          if (!copyThisRow && entity instanceof EstimateItem && entity.isAssemblyHeader) 
            copyThisRow = true;

          if (copyThisRow) {
            // Data that goes on the clipboard needs to be cloned.
            // This is because a user should be able to copy rows from the grid to the clipboard, and then modify
            // the records on the grid and then paste the clipboard containing the original data.
            if (entity instanceof EstimateItem) {
              const clonedCopy = entity.clone();

              entity = clonedCopy;
            }

            let asText = [];
            this.viewState.columns.forEach((col) => {
              asText.push(this.viewState.getFormattedGridText(row, col));
            });
            
            clipboard.addRow(SpreadsheetClipboard.createRowDataEntry(row.index, entity, asText.join('\t')));
            actionCompleted = true;
          }
        });
      } finally {
        this.clipboard.endClipboardChange();
      }
    }

    return actionCompleted;
  }

  public doClipboardCopyCells(
    clipboard: SpreadsheetClipboard,
    viewState: ViewState,
    cells: { rowIndex: number; colIndex: number }[]
  ): boolean {
    let actionCompleted = false;
    clipboard.clear();
    if (cells.length) {
      try {
        this.clipboard.startClipboardChange();

        cells.forEach((cell) => {
          const row = viewState.getRowAtIndex(cell.rowIndex);
          if (row && ViewRow.isDataItemRow(row) && cell.colIndex < viewState.columns.length) {
            //If it is a formula name cell, copy formula Id, since Formula Name value is populated based on the Id selected.
            const columnInfo = viewState.columns[cell.colIndex];
            const dataType = columnInfo.dataType;
            let fieldName = columnInfo.fieldName;
            let value = viewState.getFieldValue(row.dataItem as object, fieldName);
            //let valueToStoreOnBrowser = value;

            if (row.dataItem instanceof EstimateItem && EstimateItem.isWbsItemFieldName(fieldName)) {
              const item = row.dataItem as EstimateItem;
              const wbsItem = item.getLowestWbsAssignmentFromFieldName(fieldName);
              if (wbsItem) {
                // If it is a WBS column, copy the bottom level wbs because that is the only one that is actually assigned to the item.
                value = wbsItem;
                fieldName = item.getLowestWbsItemsByCodeFieldName(fieldName);
              }
            }

            const entry = SpreadsheetClipboard.createCellDataEntry(
              cell.rowIndex,
              cell.colIndex,
              fieldName,
              dataType,
              value,
              this.viewState.getFormattedGridText(row, columnInfo)
            );

            //entry.cellData.actualValue = value;
            //entry.cellData.displayValue = value;
            actionCompleted = true;
            clipboard.addCell(entry);
          }
        });
      } finally {
        this.clipboard.endClipboardChange();
      }
    }

    return actionCompleted;
  }

  public queryClipboardCopy(state: CommandState, arg?: any): boolean {
    let canCopy = false;
    const selection = this.viewState.getSelection();
    if (selection.isRowSelection) {
      if (state) {
        ToolbarHelper.updateRowOverrides(this.translation, state, selection.isSingleRowSelection);
      }
      const rows = this.viewState.getSelectedRows().filter((row) => ViewRow.isDataItemRow(row));
      if (selection.isSingleRowSelection) {
        canCopy =
          rows.filter(
            (row) =>
              !(row.dataItem instanceof EstimateItemParentFooter) && !(row.dataItem instanceof EstimateItemGroupRow)
          ).length > 0;
      } else {
        canCopy = rows.length > 0;
      }
    } else if (selection.isSingleCell) {
      const cells = this.viewState.getSelectedCellIndexes();
      // Select a cell and double click a row header then cells will be undef
      if (!cells || !cells.length || !cells[0]) {
        return false;
      }

      if (state) {
        ToolbarHelper.updateCellOverrides(this.translation, state, selection.isSingleCell);
      }

      const row = this.viewState.viewTable.getRowByIndex(cells[0].rowIndex);
      canCopy = row && ViewRow.isDataItemRow(row) && !(row.dataItem instanceof EstimateItemParentFooter);
    } else if (selection.isCellOrCellsSelection) {
      const cells = this.viewState.getSelectedCellIndexes();
      // Select a cell and double click a row header then cells will be undef
      if (!cells || !cells.length || !cells[0]) {
        return false;
      }

      if (state) {
        ToolbarHelper.updateCellOverrides(this.translation, state, selection.isSingleCell);
      }

      canCopy = cells.any(cell => {
        const row = this.viewState.viewTable.getRowByIndex(cells[0].rowIndex);
        return (row && ViewRow.isDataItemRow(row) && !(row.dataItem instanceof EstimateItemParentFooter));
      });
    }

    if (state) 
      state.isDisabled = !canCopy;

    return canCopy;
  }

  private static addItemToList(item: EstimateItem, list: EstimateItem[], estimate: Estimate, isRowCut = false) {
    if (!isRowCut) {
      item.id = estimate.getNewRecordId();
    }

    item.order = estimate.getNextEstimateItemOrder();
    list.push(item);
  }

  // UT in estimate.component
  private prepareItemsToPaste(estimate: Estimate, clipboardEstimateItems: EstimateItem[], copyAssemblyIds?: boolean): EstimateItem[] {
    const createdOn = new Date();
    const estimateItems: EstimateItem[] = [];
    // Entries are EstimateItem or EstimateItemParentHeader only
    //let clipboardEstimateItems = this.clipboard.entries.map(e => e.rowData.entity as EstimateItem);
    const allItems = this.clipboard.isRowCut ? this.clipboard.estimateItems : estimate.estimateItems.getAll();
    const headerMembers: { [id: string]: [EstimateItem, boolean][] } = {};

    // MEPTW-2606: Clone assembly full or partial
    // 1. Find assembly headers and members
    const headers = clipboardEstimateItems.filter((ei) => ei.isAssemblyHeader) as EstimateItemParentHeader[];
    const members = clipboardEstimateItems.filter((ei) => ei.isAssemblyMember);

    // 2. Find headers' members from estimate, but keep headers in clipboard
    headers.forEach((header) => {
      const array: [EstimateItem, boolean][] = [];
      allItems
        .filter((ei) => ei.isAssemblyMember && ei.parentItemId === header.id)
        .forEach((ei) => array.push([ei, false]));
      headerMembers[header.id] = array;
    });

    // 3. Mark headers' members and remove them from clipboard
    members.forEach((member) => {
      const array = headerMembers[member.parentItemId];
      if (array) {
        const pair = array.firstOrDefault((item) => item[0].id === member.id);
        if (pair) {
          pair[1] = true;
        }
        clipboardEstimateItems.remove(member);
      }
    });

    // 4. Add headers and the rest, but sort them by order first
    clipboardEstimateItems
      .sort((a, b) => a.order - b.order)
      .forEach((entity: EstimateItem) => {
        if (entity.isAssemblyMember) {
          const member = entity.clone();
          if (!this.clipboard.isRowCut) {
            member.createdOn = createdOn;
            member.lastModifiedOn = createdOn;
          }

          // MEPTW-2606: Detach assembly member
          const parent = estimate.estimateItems.getById(member.parentItemId);
          if (parent) {
            if (parent.childItems) {
              parent.childItems.remove(member);
            }
            member.parentItems.remove(parent);
          }
          if (copyAssemblyIds === true) {
            member.assemblyHeaderId = entity.assemblyHeaderId;
            member.assemblyMemberId = entity.assemblyMemberId;
            member.parentItemId = this.parentItemId;
          }
          else {
            member.assemblyHeaderId = undefined;
            member.assemblyMemberId = undefined;
            member.parentItemId = undefined;
          }

          member.afterIdsLoaded();

          EstimateItemsSpreadsheetRowCellCommandExecuter.addItemToList(
            member,
            estimateItems,
            estimate,
            this.clipboard.isRowCut
          );
        } else if (entity.isAssemblyHeader) {
          const array = headerMembers[entity.id];

          // Add header if it has any members
          if (array.length) {
            const header = headers.mustFind((hdr) => hdr.id === entity.id);
            const assemblyHeaderId = header.assemblyHeaderId;
            const newHeader = header.clone();
            newHeader.id = estimate.getNewRecordId();
            if (!this.clipboard.isRowCut) {
              newHeader.createdOn = createdOn;
              newHeader.lastModifiedOn = createdOn;
            }

            newHeader.assemblyHeaderId = assemblyHeaderId;

            newHeader.afterIdsLoaded();

            EstimateItemsSpreadsheetRowCellCommandExecuter.addItemToList(
              newHeader,
              estimateItems,
              estimate,
              this.clipboard.isRowCut
            );

            // Get its marked members; use all if none selected
            let marked = array.filter((item) => item[1] === true).map((item) => item[0]);
            if (marked.length === 0) {
              marked = array.map((item) => item[0]);
            }

            // Add them
            marked.forEach((item) => {
              const newItem = item.clone();
              newItem.id = estimate.getNewRecordId();
              if (!this.clipboard.isRowCut) {
                newItem.createdOn = createdOn;
                newItem.lastModifiedOn = createdOn;
              }

              newItem.assemblyMemberId = item.assemblyMemberId;
              newItem.assemblyHeaderId = assemblyHeaderId;
              newItem.parentItemId = newHeader.id;
              newItem.afterIdsLoaded();

              EstimateItemsSpreadsheetRowCellCommandExecuter.addItemToList(
                newItem,
                estimateItems,
                estimate,
                this.clipboard.isRowCut
              );
            });

            // Add its footer
            const footer = allItems.firstOrDefault(
              (ei) => ei.isAssemblyFooter && ei.assemblyHeaderId === header.assemblyHeaderId
            );
            if (footer) {
              const newFooter = new EstimateItemParentFooter(estimate, '');
              newHeader.estimateItemParentFooter = newFooter;
              newFooter.estimateItemParentHeader = newHeader;

              newFooter.description = footer.description;
              newFooter.assemblyHeaderId = assemblyHeaderId;
              newFooter.parentItemId = newHeader.id;
              newFooter.afterIdsLoaded();              
              EstimateItemsSpreadsheetRowCellCommandExecuter.addItemToList(newFooter, estimateItems, estimate);
            }
          }
        } else {
          const item = entity.clone();
          if (!this.clipboard.isRowCut) {
            item.createdOn = createdOn;
            item.lastModifiedOn = createdOn;
          }

          EstimateItemsSpreadsheetRowCellCommandExecuter.addItemToList(item, estimateItems, estimate);
        }
      });
    return estimateItems;
  }

  public executeClipboardPaste(arg?: any): boolean {
    if ( ! this.queryClipboardPaste(undefined))
      return false;

    const viewState = this.viewState;
    const vrm = viewState.viewRecManager as EstimateViewRecManager;
    let pasteCompleted = false;
    let calculateTotalsPage = false;
    let firstId: string;
    let estimate: Estimate;
    //let clipboardEntryValue : any;//can be a string or an object at times

    const estimateDest = vrm.viewRecParent as Estimate;
    //const estimateSource = this.clipboard.viewRecParent as Estimate;

    // MEPTW-3183
    estimate = estimateDest;
    // if (estimateDest.id !== estimateSource.id) {
    //   // pasting item to the different estimate
    //    estimate = estimateDest;
    // } else {
    //   // pasting item to the same estimate
    //    estimate = estimateSource;
    // }

    if (this.clipboard.containsRowData) {
      let itemsWereAdded = false;
      const clipRows = this.clipboard.getRows();

      if (clipRows[0].entity instanceof EstimateItem) {
        const clipboardEstimateItems = clipRows.map((row) => row.entity as EstimateItem);
        const estimateItems = this.prepareItemsToPaste(estimate, clipboardEstimateItems);

        if (true) {
          if (estimateItems.length) {
            firstId = estimateItems[0].id;
            EstimateDataSource.addEstimateItemsToEstimate(estimate, estimateItems);
            itemsWereAdded = true;
            pasteCompleted = true;

            if (vrm.estimateDataAccess) {
              try {
                vrm.estimateDataAccess.batchAddBegin();
                this.undoRedoStack.startBlock(vrm.uiContext, ChangeType.Add, ChangeMethod.RowPaste);
                estimateItems.forEach((estimateItem) => {
                  if (!estimateItem.isAssemblyFooter) {
                    vrm.estimateDataAccess.addItem(estimateItem.typeId, estimateItem, ChangeMethod.RowPaste);
                    const trackableChangeAdd = new TrackableChangeAddRecord(estimateItem, ChangeMethod.RowPaste);
                    vrm.trackableChangeHappened(trackableChangeAdd);

                    this.undoRedoStack.addChange(trackableChangeAdd, vrm.uiContext);
                  }
                });
              } finally {
                this.undoRedoStack.endBlock();
                vrm.estimateDataAccess.batchAddEnd((count: number) => this.batchAddCompleted(count));
              }
            }
          }

          if (itemsWereAdded) {
            viewState.gridDataHasChanged();

            // This will cause the new view to be built according to whatever the viewInfo says
            viewState.refreshGrid(ViewTableRowsChangedReason.rows, (rows: ViewRow[]) => {
              viewState.setSelectionByRowIdAndFieldName(firstId, EstimateItem.nameof('takeoffQuantity'));
              viewState.gridSelectedItemChangedHandler();
            });
          }
        }
      }

      if (pasteCompleted) 
        calculateTotalsPage = true;

    } else if (this.clipboard.containsCellData) {
      const cells = this.clipboard.getCells();
      if (cells.length === 1) {
        const entry = cells[0];
        const selection = this.viewState.getSelection();

        if (selection.isSingleCell) {
          pasteCompleted = this.checkAndPasteValueToCell(estimate, entry);
        }
      }
    } else if (this.clipboard.containsRawText) {
      const selection = this.viewState.getSelection();

      if (selection.isSingleCell) {
        pasteCompleted = this.checkAndPasteValueToCell(estimate, this.clipboard.clipboardRawTextEntry);
      }
    }

    if (calculateTotalsPage) {
      const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
      vrm.calculateTotalsPage();
    }

    return pasteCompleted;
  }


  doBatchEndClipboardDelete(changeMethod: ChangeMethod ) {
      const deleteWasCut: boolean = (changeMethod === ChangeMethod.RowCut);
      this.viewState.viewRecManager.batchChangeEnd(ChangeType.Delete, changeMethod, (count: number) => this.batchDeleteCompleted(count, deleteWasCut));
  }

  batchDeleteCompleted(count: number, deleteWasCut: boolean) {
      if (!deleteWasCut) {
          console.log("DEV TODO: removeApplyToMark. 2 ways of delete: Trashcan or More.Delete, each w/ different impl., hence the former not calling removeApplyToMark")
      }
      if (this.snackbarService && !deleteWasCut) {
          const message = this.translation.translate<string>("estimates.snackbar.estimateItemDeletedSuccess", { value: count });
          this.snackbarService.show("twineworkspace-estimates", SnackbarEntryMessageType.Success, message, SnackbarEntryActionType.None);
      }
  }

  batchAddCompleted(count: number) {
      if (this.snackbarService) {
          const message = this.translation.translate<string>("estimates.snackbar.estimateItemAddedSuccess", { value: count });        
          this.snackbarService.show("twineworkspace-estimates", SnackbarEntryMessageType.Success, message, SnackbarEntryActionType.None);
      }
  }

  public checkAndPasteValueToCell(estimate: Estimate, entryOrString: SpreadsheetClipboardCell | string): boolean {
    const selection = this.viewState.getSelection();
    const row = this.viewState.getRowAtIndex(selection.ranges[0].row1);
    const entity = row.dataItem as EstimatingEntity;
    const columnInfo = this.viewState.columns[selection.ranges[0].column1];
    let entry: SpreadsheetClipboardCell;

    if (typeof entryOrString === 'string') {
      let value: string | number | boolean | Date = entryOrString;
      if (columnInfo.dataType === DataType.Number)
        value = FormatParse.parseFloatFromFormat(entryOrString, columnInfo.format);
      else if (columnInfo.dataType === DataType.Date) 
        value = FormatParse.parseDate(entryOrString, columnInfo.format);
      else if (columnInfo.dataType === DataType.Boolean)
        value = FormatParse.parseBoolean(entryOrString, columnInfo.format);

      entry = SpreadsheetClipboard.createCellDataEntry(
        selection.ranges[0].row1,
        selection.ranges[0].column1,
        columnInfo.fieldName,
        columnInfo.dataType,
        value,
        entryOrString
      );
    } else {
      entry = entryOrString;
    }

    if (ViewRow.isDataItemRow(row) && entry.columnIndex < this.viewState.columns.length) {
      if (columnInfo && columnInfo.dataType === entry.dataType) {
        let fieldName = columnInfo.fieldName;
        let dataType = columnInfo.dataType;

        if (entity instanceof EstimateItem && EstimateItem.isWbsItemFieldName(fieldName)) {
          fieldName = entity.getLowestWbsItemsByCodeFieldName(fieldName);
          dataType = DataType.Object;
        }

        const allowPaste = this.allowPasteToCell(entry.value, row.dataItem, fieldName, dataType, estimate, entry);

        if (allowPaste) {
          this.viewState.applyUserChange(entity, fieldName, entry.value, ChangeMethod.CellPaste);
          return true;
        }
      }
    }
    return false;
  }

  public allowPasteToCell(
    value: string | number | boolean | Date | object,
    entity: EstimatingEntity,
    destFieldName: string,
    destDataType: DataType,
    estimate: Estimate,
    copiedCell: SpreadsheetClipboardCell
  ): boolean {
    let allowPaste = false;

    if (entity.fieldChangeAllowed(destFieldName, ChangeMethod.CellPaste)) {
      allowPaste = true;

      if (entity instanceof EstimateItem) {
        const item = entity as EstimateItem;

        if (EstimateItem.isWbsItemFieldName(destFieldName) || EstimateItem.isWbsItemFieldName(copiedCell.fieldName)) {
          const wbsItemfieldName = item.getLowestWbsItemsByCodeFieldName(destFieldName);
          if (wbsItemfieldName) {
            allowPaste = wbsItemfieldName === copiedCell.fieldName;
          } else {
            allowPaste = false;
          }
        } else if (this.fieldNameIsUnit(entity, destFieldName)) {
          allowPaste = false;
          if (typeof value === 'string') allowPaste = estimate.units.getByKey(value) !== undefined;
          // no need to check boolean fields, any boolean can be copied to another
          // } else if (this.fieldNameIsTaxable(entity, destFieldName)) {
          //   if (copiedCell?.fieldName === EstimateItem.nameof("isTaxable")) {
          //       allowPaste = true;
          //   } else {
          //       allowPaste = false;
          //   }
        } else if (destFieldName === EstimateItem.nameof('formulaName')) {
          if (typeof value === 'string') {
            const item = estimate.formulaRepository.firstOrDefault((item) => item.name === value);
            allowPaste = item != undefined;
          }
        } else if (destDataType !== copiedCell.dataType) {
          allowPaste = false;
        } else {
          const cifnDest = entity.getCostItemAndFieldName(destFieldName);
          if ( ! cifnDest) {
            allowPaste = true;
          } else {
            if (CostItem.isLabEqFieldName(cifnDest.fieldName)) {
              allowPaste = this.allowableLabEqValue(estimate, cifnDest.costItem, cifnDest.fieldName, value.toString());
            } else {
              const clipboardCellIsConversionUnit = EstimateItem.isCostItemFieldName(copiedCell.fieldName, CostItem.nameof('conversionUnit'));
              const destinationIsConversionUnit = cifnDest && cifnDest.fieldName === CostItem.nameof('conversionUnit');
              if (clipboardCellIsConversionUnit && !destinationIsConversionUnit) {
                allowPaste = false;
              } else if (!clipboardCellIsConversionUnit && destinationIsConversionUnit) {
                allowPaste = false;
              } else if (clipboardCellIsConversionUnit && destinationIsConversionUnit) {
                // only allow pasting if there is a non-zero productivty
                if (!cifnDest.costItem || !cifnDest.costItem.conversion) {
                  allowPaste = false;
                }
              }
            }
          }
        }
      }
    }
    return allowPaste;
  }

  allowableLabEqValue(estimate: Estimate, costItem: CostItem, fieldName: string, value: string): boolean {
    let match = false;

    if (fieldName === CostItem.nameof("labEqDatabaseId")) {
      match = estimate.labEqDatabases?.getByKey(value) != undefined;
    } else if (fieldName === CostItem.nameof("labEqDatabaseName")) {
        match = estimate.labEqDatabases?.any(db => db.name === value);
    } else if (costItem && (costItem.costCategory === CostCategory.Labor || costItem.costCategory === CostCategory.Equipment)) {
      const isEquipment = costItem.costCategory === CostCategory.Equipment;
      if (fieldName === CostItem.nameof("code")) {
        const rep = isEquipment ? estimate.labEqFleets : estimate.labEqCrews;
        match = rep?.getByKeys([costItem.labEqDatabaseId, value]) != undefined;
      } else if (fieldName === CostItem.nameof("labEqRateTableName")) {
        const rep = isEquipment ? estimate.labEqEquipmentRateTables : estimate.labEqLaborRateTables;
        match = rep?.getByKeys([costItem.labEqDatabaseId, value]) != undefined;
      } else if (fieldName === CostItem.nameof("labEqRateTableColumnName")) {
        const rep = isEquipment ? estimate.labEqEquipmentRateTables : estimate.labEqLaborRateTables;
        const matchObj = rep?.getByKeys([costItem.labEqDatabaseId, value]);
        if (matchObj) {
          const rateTable = matchObj as LabEqRateTable;
          match = rateTable.baseRateColumns.firstOrDefault(br => br.name === value) != undefined;
        }
      }
    }

    return match;
  }


  public fieldNameIsUnit(entity: EstimatingEntity, fieldName: string): boolean {
    let unitField = false;
    if (entity instanceof EstimateItem) {
      const ciaf = entity.getCostItemAndFieldName(fieldName);
      if (ciaf) {
        unitField = ciaf.fieldName === CostItem.nameof('unit');
      } else if (fieldName === EstimateItem.nameof('takeoffUnit')) {
        unitField = true;
      }
    }

    return unitField;
  }

  // public fieldNameIsTaxable(entity: EstimatingEntity, fieldName: string): boolean {
  //     let taxableField = false;
  //     if (entity instanceof EstimateItem) {
  //         if (fieldName === EstimateItem.nameof("isTaxable")) {
  //             taxableField = true;
  //         }
  //     }

  //     return taxableField;
  // }

  canPasteEntity(entity: EstimatingEntity, viewRecTypeId: string): boolean {
    if (!(entity instanceof EstimatingEntity) || viewRecTypeId !== entity.typeId)
        return false;
    return true;
  }


  public queryClipboardPaste(state: CommandState, arg?: any): boolean {
    // assume disabled
    if (state) 
      state.isDisabled = true;

    if (this.isReadOnlyEstimate())
      return false;


    if (this.clipboard.isEmpty) 
      return false;

    let canPaste = false;
    const viewState = this.viewState;
    const selection = viewState.getSelection();
    const range = selection.ranges[0];

    if (!range) 
      return false;

    const col = viewState.getColumnAtIndex(range.column1);
    const row = viewState.getRowAtIndex(range.row1);
    const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
    const estimate = vrm.viewRecParent as Estimate;

    if (this.clipboard.containsRowData) {
      const rows = this.clipboard.getRows();
      if (state) {
        ToolbarHelper.updateRowOverrides(this.translation, state, rows.length <= 1);
      }

      // pasting rows

      // TODO: for now, we cannot copy row between estimates
      //if (estimateDest.id !== estimateSource.id)
      //    return false;

      const entity = rows[0].entity as EstimatingEntity;
      canPaste = this.canPasteEntity(entity, vrm.viewRecTypeId);
    } else if (this.clipboard.containsCellData) {
      const cells = this.clipboard.getCells();
      // Select a cell and double click a row header then cells will be undef
      if (!cells) 
        return canPaste;

      if (state) {
        ToolbarHelper.updateCellOverrides(this.translation, state, cells.length <= 1);
      }

      if (cells.length === 1) {
        const copiedCell = cells[0];
        let fieldName = col.fieldName;
        let dataType = col.dataType;

        if (row.dataItem instanceof EstimateItem && EstimateItem.isWbsItemFieldName(fieldName)) {
          fieldName = row.dataItem.getLowestWbsItemsByCodeFieldName(fieldName);
          dataType = DataType.Object;
        }

        canPaste =
          row &&
          ViewRow.isDataItemRow(row) &&
          selection.isSingleCell &&
          range.column1 !== -1 &&
          col.dataType === copiedCell.dataType &&
          row.dataItem instanceof EstimateItem && 
          !(row.dataItem instanceof EstimateItemParentFooter) &&
          row.dataItem.fieldChangeAllowed(fieldName, ChangeMethod.CellPaste);

        if (canPaste && row.dataItem instanceof EstimateItem) {
          const item = row.dataItem as EstimateItem;
          canPaste = this.allowPasteToCell(copiedCell.value, item, fieldName, dataType, estimate, copiedCell);
        }
      }
    } else if (this.clipboard.containsRawText) {
      // For some reason, FireFox may have undef row
      if (
        selection.isSingleCell &&
        ViewRow.isDataItemRow(row) &&
        !(row.dataItem instanceof EstimateItemParentFooter) &&
        !(row.dataItem instanceof EstimateItemGroupRow)
      ) {
        canPaste = this.canPasteRawTextClipboardValue(col, row, estimate);
      }
    }

    if (state) 
      state.isDisabled = !canPaste;

    return canPaste;
  }

  public canPasteRawTextClipboardValue(column: ColumnInfo, row: ViewRow, estimate: Estimate): boolean {
    const text = this.clipboard.clipboardRawTextEntry;

    if (row.dataItem instanceof EstimateItem) {
      const item = row.dataItem as EstimateItem;
      const wbsItem = item.getLowestWbsAssignmentFromFieldName(column?.fieldName);
      const isWbsColumn = EstimateItem.isWbsItemFieldName(column?.fieldName);
      //Paste should not be enabled for the wbs which is not associated with the item
      if (wbsItem || isWbsColumn) {
        return false;
      }

      if (EstimateItem.isCostItemFieldName(column?.fieldName, CostItem.nameof('conversionUnit'))) {
        return false;
      }

      if (this.fieldNameIsUnit(item, column?.fieldName)) {
        if (typeof text === 'string') {
          return estimate.units.getByKey(text) !== undefined;
        }
        return false;
      }

      if (column.fieldName === EstimateItem.nameof('formulaName')) {
        if (!item.isAssemblyHeader && !item.isAssemblyMember) {
          if (typeof text === 'string') {
            const item = estimate.formulaRepository.getAll().firstOrDefault((item) => item.name === text);
            return item !== undefined && item != undefined;
          }
        }
        return false;
      }
    }

    let canPaste = false;

    if (column.dataType === DataType.Number) {
      const parsedValue = FormatParse.parseFloatFromFormat(text, column.format, true);
      canPaste = !isNaN(parsedValue);
    } else if (column.dataType === DataType.String) {
      canPaste = true;
    } else if (column.dataType === DataType.Boolean) {
      canPaste = text === JSON.stringify(true) || text === JSON.stringify(false) ? true : false;
    }

    return canPaste;
  }

  // Is given row assembly header w/ matching id?
  private isAssemblyHeader(index: number, assemblyHeaderId: string): boolean {
    const row = this.viewState.viewTable.getRowByIndex(index);
    if (row === undefined) {
      return undefined;
    } else {
      const ei = row.dataItem as EstimateItem;
      return ei && ei.isAssemblyHeader && ei.assemblyHeaderId === assemblyHeaderId;
    }
  }

  private insideAssembly(rowIndex: number, assemblyHeaderId: string): boolean {
    // Search up for header except the header itself (don't ask why, but just copy current behavior)
    let index = rowIndex;
    let result = this.isAssemblyHeader(index, assemblyHeaderId);
    if (result === true) {
      return false; // false for skipping the header
    } else if (result === false) {
      // Not header, so move up 1 row
      index--;

      while (index >= 0) {
        result = this.isAssemblyHeader(index, assemblyHeaderId);
        if (result === true) {
          return true;
        } else if (result === undefined) {
          // First row, bail out
          break;
        }
        index--;
      }
    }
    
    // Then down for footer
    index = rowIndex;
    while (true) {
      const row = this.viewState.viewTable.getRowByIndex(index);
      if (row === undefined) {
        // Last row, bail out
        break;
      } else {
        const ei = row.dataItem as EstimateItem;
        // Is it assembly footer w/ matching id?
        if (ei && ei.isAssemblyFooter && ei.assemblyHeaderId === assemblyHeaderId) {
          return true;
        }
      }
      index++;
    }
    return false;
  }

  public executeClipboardPasteInsert(arg?: any): boolean {
    if ( ! this.queryClipboardPasteInsert(undefined, arg))
      return false;

    const createdOn = new Date();
    const viewState = this.viewState;
    let pasteCompleted = false;
    let firstId: string;
    const estimate = this.clipboard.viewRecParent as Estimate;

    if (this.clipboard.containsRowData) {
      const ranges = this.viewState.getSelection().ranges;
      const range = ranges[0];
      const row1 = this.viewState.viewTable.getRowByIndex(range.row1);
      const row0 = this.viewState.viewTable.getRowByIndex(range.row1 - 1);
      
      const firstOrder = row1?.dataItem.order;
      let aboveRowOrder: number;
      //To insert a row above the 1st row
      if (row0) {
        aboveRowOrder = row0.dataItem.order;
      } else {
        aboveRowOrder = firstOrder - 1;
      }
      
      const diff = firstOrder - aboveRowOrder;

      let itemsWereAdded = false;
      const clipRows = this.clipboard.getRows();
      if (clipRows[0].entity instanceof EstimateItem) {
        const clipboardEstimateItems = clipRows.map((row) => row.entity as EstimateItem);
        const assemblyHeaderId = row1?.dataItem?.assemblyHeaderId;
        this.parentItemId = row1?.dataItem?.parentItemId;
        let estimateItems = this.prepareItemsToPaste(estimate, clipboardEstimateItems, this.insideAssembly(range.row1, assemblyHeaderId));
        estimateItems = estimateItems.sort((a, b) => a.order - b.order);
        const incrementOrder = diff / (estimateItems.length + 1);
        const newEstimateItems: EstimateItem[] = [];
        let containsAssemblyHeader = false;

        estimateItems.forEach((item) => {
          if (item.isAssemblyHeader) {
            //check for the entire assembly to be copied
            containsAssemblyHeader = true;
          }
        });

        estimateItems.forEach((estimateItem) => {
          const member = estimateItem.clone();
          if (!this.clipboard.isRowCut) {
            member.createdOn = createdOn;
            member.lastModifiedOn = createdOn;
          }

          //prepareItemsToPaste() method creates new ID for item already
          //member.id = estimate.getNewRecordId();
          member.order = aboveRowOrder + incrementOrder;
          aboveRowOrder += incrementOrder;
          newEstimateItems.push(member);
        });

        if (newEstimateItems.length) {
          firstId = newEstimateItems[0].id;
          EstimateDataSource.addEstimateItemsToEstimate(estimate, newEstimateItems);
          itemsWereAdded = true;
          pasteCompleted = true;

          const vrm = viewState.viewRecManager as EstimateViewRecManager;
          if (vrm.estimateDataAccess) {
            try {
              vrm.estimateDataAccess.batchAddBegin();
              this.undoRedoStack.startBlock(vrm.uiContext, ChangeType.Add, ChangeMethod.RowPasteInsert);

              newEstimateItems.forEach((estimateItem) => {
                if (!estimateItem.isAssemblyFooter) {
                  vrm.estimateDataAccess.addItem(estimateItem.typeId, estimateItem, ChangeMethod.RowPasteInsert);
                  const trackableChangeAdd = new TrackableChangeAddRecord(estimateItem, ChangeMethod.RowPasteInsert);
                  vrm.trackableChangeHappened(trackableChangeAdd);

                  this.undoRedoStack.addChange(trackableChangeAdd, vrm.uiContext);
                }
              });
            } finally {
              this.undoRedoStack.endBlock();
              vrm.estimateDataAccess.batchAddEnd();
            }
          }
        }

        if (itemsWereAdded) {
          viewState.gridDataHasChanged();

          // This will cause the new view to be built according to whatever the viewInfo says
          viewState.refreshGrid(ViewTableRowsChangedReason.rows, (rows: ViewRow[]) => {
            if (firstId) {
              // try to set the focus on the takeoff column of the first row that was added
              // TODO: this needs work
              const rowIndex = this.viewState.viewTable.getRowIndexFromId(firstId);

              let colIndex = 0;
              for (let ix = 0; ix < viewState.columns.length; ++ix) {
                if (viewState.columns[ix].fieldName == EstimateItem.nameof('takeoffQuantity')) {
                  colIndex = ix;
                  break;
                }
              }

              if (rowIndex >= 0 && colIndex >= 0) {
                viewState.setSelectionToCell(rowIndex, colIndex);
              }

              viewState.gridSelectedItemChangedHandler();
            }
          });
        }

        if (pasteCompleted) {
          const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
          vrm.calculateTotalsPage();
        }
      }
    }

    return pasteCompleted;
  }

  public queryClipboardPasteInsert(state: CommandState, arg?: any): boolean {
    // assume disabled
    if (state) 
      state.isDisabled = true;

    if (this.isReadOnlyEstimate())
      return false;

    // Must be Takeoff view
    const viewInfo = this.viewState.getViewInfo();
    if (viewInfo.key != ViewInfoKeys.Takeoff) {
      return false;
    }

    // Must have rows in clipboard
    if (!this.clipboard.containsRowData) {
      return false;
    }

    // Must select 1 row in grid
    const rows = this.viewState.getSelectedRows();
    if (rows.length !== 1) {
      return false;
    }

    // Must be same rec type
    const clipRows = this.clipboard.getRows();
    // Ditto
    /*const entity = clipRows[0].entity as EstimatingEntity;
        if (!EstimateItemsExecuter.canPasteEntity(entity, vrm.viewRecTypeId)) {
            return false;
        }*/

    const canPasteInsert = this.doQueryClipboardPasteInsert(clipRows, rows);
    if (state) 
      state.isDisabled = !canPasteInsert;

    return canPasteInsert;
  }

  // Factored out so that it doesn't depend on VS and ClipB
  public doQueryClipboardPasteInsert(clipRows: SpreadsheetClipboardRow[], rows: ViewRow[]): boolean {
    const clipboardEstimateItems = clipRows.map((row) => row.entity as EstimateItem);
    const firstClipboardEstimateItemHeaderId = clipboardEstimateItems[0].assemblyHeaderId;
    const row = rows[0];
    const estItem = row.dataItem as EstimateItem;

    // check clipboard items are same assembly
    let invalidClipboardItems = false;
    let clipboardHasAssemblyItems = false;
    let containsAssemblyHeader = false;
    let containsMorethanOneAssemblyItems = false;

    clipboardEstimateItems.forEach((cei) => {
      if (cei.assemblyHeaderId || cei.assemblyMemberId) {
        clipboardHasAssemblyItems = true;
      }

      if (cei.isAssemblyHeader) {
        containsAssemblyHeader = true;
      }

      if (cei.assemblyHeaderId !== firstClipboardEstimateItemHeaderId) {
        if (!containsAssemblyHeader) 
          containsMorethanOneAssemblyItems = true;
        if (estItem.isAssemblyMember) {
          invalidClipboardItems = true;
          return false;
        }
      }
    });

    if (invalidClipboardItems) {
      return false;
    }

    if (estItem.isAssemblyFooter) {
      if (
        clipboardHasAssemblyItems &&
        (estItem.assemblyHeaderId !== firstClipboardEstimateItemHeaderId ||
          containsAssemblyHeader ||
          containsMorethanOneAssemblyItems)
      ) {
        return false;
      } else if (estItem.assemblyHeaderId !== firstClipboardEstimateItemHeaderId) {
        return false;
      }
    }

    if (!estItem.isAssemblyMember) {
      return true;
    }

    if (containsAssemblyHeader || estItem.assemblyHeaderId !== firstClipboardEstimateItemHeaderId) {
      return false;
    }
    return true;
  }

  public executeAddNew(arg?: any): boolean {
    if (!this.queryAddNew(undefined)) {
      return false;
    }

    const viewState = this.viewState;
    const vrm = viewState.viewRecManager as EstimateViewRecManager;
    const estimate = vrm.viewRecParent as Estimate;
    const estimateItem = new EstimateItem(estimate, estimate.getNewRecordId())
    
    estimateItem.order = estimate.getNextEstimateItemOrder();
    estimateItem.description = this.translation.translate("estimates.estimate.newItemDefaultDescription");
    
    if (vrm.estimateDataAccess) {
      vrm.estimateDataAccess.ecNotifier.itemsAddFailed$.pipe(take(1)).subscribe((error) => {
        this.addNewFailed(estimateItem.id, error)
      });

      vrm.estimateDataAccess.ecNotifier.itemsAdded$.pipe(take(1)).subscribe((result) => {
        this.addNewSuccess(estimateItem.id, result);
      });

    vrm.estimateDataAccess.addItem(estimateItem.typeId, estimateItem, ChangeMethod.RowPaste);
    }

    return true;
  }

  public queryAddNew(state: CommandState, arg?: any): boolean {
    const allow = ! this.isReadOnlyEstimate();
    if (state) 
      state.isDisabled = !allow;

    return allow;
  }

  addNewSuccess(estimateItemAddedId: string, result: { estimateId: string, trackableChanges: TrackableChangeAddRecord[]}) {
    const viewState = this.viewState;
    const vrm = viewState.viewRecManager as EstimateViewRecManager;    
    const estimate = vrm.viewRecParent as Estimate;
    const trackableChangeAdd = result.trackableChanges[0];

    if (result.estimateId === estimate.id && trackableChangeAdd.idOfRecord === estimateItemAddedId) {
      const estimateItem = trackableChangeAdd.addedRecord as EstimateItem;
      
      EstimateDataSource.addEstimateItemsToEstimate(estimate, [estimateItem]);
  
      vrm.trackableChangeHappened(trackableChangeAdd);

      this.undoRedoStack.addChange(trackableChangeAdd, vrm.uiContext);
  
      viewState.gridDataHasChanged();

      // This will cause the new view to be built according to whatever the viewInfo says
      viewState.refreshGrid(ViewTableRowsChangedReason.rows, (rows: ViewRow[]) => {
        if (rows.firstOrDefault(row => row.dataItem.id === estimateItem.id)) {
          viewState.setSelectionByRowIdAndFieldName(estimateItem.id, EstimateItem.nameof("description"));
          viewState.gridSelectedItemChangedHandler();
          viewState.setFocusOnGrid();
        } else {
          const message = this.translation.translate("estimates.snackbar.noAddedItemIsInView");
          this.snackbarService.show("twineworkspace-estimates", SnackbarEntryMessageType.Warning, message, SnackbarEntryActionType.None);
        }          
      });
    }
  }

  addNewFailed(estimateItemId: string, error: {estimateId: string, trackableChanges: TrackableChangeAddRecord[]}) {
    const viewState = this.viewState;
    const vrm = viewState.viewRecManager as EstimateViewRecManager;    
    const estimate = vrm.viewRecParent as Estimate;
    const trackableChangeAdd = error.trackableChanges[0];

    if (error.estimateId === estimate.id && trackableChangeAdd.idOfRecord === estimateItemId) {
      const message = this.translation.translate("errorMessageForServiceFailures.creatingItem");
      this.snackbarService.show("twineworkspace-estimates", SnackbarEntryMessageType.Error, message, SnackbarEntryActionType.None);
    }
  }


  isReadOnlyEstimate(): boolean {
    const viewState = this.viewState;
    const vrm = viewState.viewRecManager as EstimateViewRecManager;
    const estimate = vrm.viewRecParent as Estimate;
    return estimate && estimate.readOnly;
  }
  
  //=============================================================================
  // queryModifyCells: Query handler for ModifyCells
  //=============================================================================
  public queryModifyCells(state: CommandState, arg?: any): boolean {
    if ( ! this.modifyCellsCommand) {
      const modifyCellsModalAdapter = this._modalAdapters?.firstOrDefault((ma) => ma.id === ModalAdapterIds.ModifyCells);
      this.modifyCellsCommand = new ModifyCellsCommand(this.viewState, this.undoRedoStack, this.snackbarService, this.translation, modifyCellsModalAdapter);
    }
    
    return this.modifyCellsCommand.queryCommand(state, arg);
  }

  //=============================================================================
  // executeModifyCells : Execute handler for ModifyCells
  //=============================================================================
  public executeModifyCells(arg?: any): boolean {
    if ( ! this.modifyCellsCommand) {
      const modifyCellsModalAdapter = this._modalAdapters?.firstOrDefault((ma) => ma.id === ModalAdapterIds.ModifyCells);
      this.modifyCellsCommand = new ModifyCellsCommand(this.viewState, this.undoRedoStack, this.snackbarService, this.translation, modifyCellsModalAdapter);
    }
    
    return this.modifyCellsCommand.executeCommand(arg);
  }  

  //=============================================================================
  // queryCombineLikeItems : Query handler for CombineLikeItems
  //=============================================================================
  public queryCombineLikeItems(state: CommandState, arg?: any): boolean {
    return this.combineLikeItemCommand.queryCommand(state, arg);
  }

  //=============================================================================
  // executeCombineLikeItems : Execute handler for CombineLikeItems
  //=============================================================================
  public executeCombineLikeItems(arg?: any): boolean {
    const done = this.combineLikeItemCommand.executeCommand(arg);
    this.executeRefresh();
    return done;
  }  
}
