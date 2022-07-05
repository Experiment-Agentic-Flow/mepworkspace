import {
    SnackbarService,
    SpreadsheetRowCellCommandNames,
    UndoRedoStack,
    ViewState,
    TrackableChangeAddRecord,
    ModalAdapter,
    SnackbarEntryMessageType,
    SnackbarEntryActionType,
  } from '@hcworkspace/ecui/ui-common';
  import { ViewTableRowsChangedReason } from '@hcworkspace/ecui/ui-common';
  import {
    ChangeMethod,
    ChangeType,
    ColumnInfo,
    DataType,
    FieldPath,
    FieldUtils,
    FormatParse,
    RepositoryById,
  } from '@hcworkspace/ecui/utils-common';
import { ViewInfoKeys } from '@hcworkspace/ecui/ui-common';
import { ViewRow, ViewGroupRow, ViewGroupEndRow } from '@hcworkspace/ecui/ui-common';
import { CommandState, ViewRec } from '@hcworkspace/ecui/ui-common';
import {
  SpreadsheetClipboard,
  SpreadsheetClipboardCell,
  SpreadsheetClipboardRow,
} from 'libs/ecui/ui-common/src/lib/components/spreadsheet/spreadsheet-clipboard/spreadsheet-clipboard';
import { EstimatingEntity } from '../../../data/TwineRec';
import { CostItem } from '../../../data/CostItem';
import {
  EstimateItem,
  EstimateItemGroupRow,
  EstimateItemParentFooter,
  EstimateItemParentHeader,
} from '../../../data/EstimateItem';
import { EstimateViewRecManager } from '../../../data/EstimateViewRecManager';
import { Estimate } from '../../../data/Estimate';
import { EstimateDataSource } from '../../../data/EstimateDataSource';
import { TranslocoService } from '@ngneat/transloco';
import { ToolbarHelper } from '../helpers/ToolbarHelper';
import { RowCellCommandExecuter } from './rowcell-command-executer';
import { WbsItem } from '../../../data/WbsItem';
import { Cost, CostLibraryItemService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  RepriceDetails,
  RepriceEstimateItem,
} from 'libs/ecui/ui-common/src/lib/components/spreadsheet/reprice/helpers/RepriceEstimateItem';
import { RepriceCostLibraryItem } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/reprice/helpers/RepriceCostLibraryItem';
import { CosttypeService } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { RepriceMode } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/reprice/helpers/reprice-mode';
import { UserAppDataViewModel } from '@hcworkspace/ecui/shared/components';
import { ApplicationSettingsFacade } from '@hcworkspace/ecui/application-settings';
import { EstimateChangeHelper } from '../helpers/EstimateChangeHelper';
import { CostLibrariesFacade } from '@hcworkspace/ecui/cost-library/data-access';

export class EstimateItemsSpreadsheetRowCellCommandExecuter extends RowCellCommandExecuter {
  private readonly _modalAdapters: ModalAdapter[];
  private _itemService: CostLibraryItemService;
  private _costTypeService: CosttypeService;
  private _costLibraryFacade: CostLibrariesFacade;
  private userAppData: UserAppDataViewModel = new UserAppDataViewModel();
  constructor(
    viewState: ViewState,
    clipboard: SpreadsheetClipboard,
    undoRedoStack: UndoRedoStack,
    snackbarService: SnackbarService,
    translation: TranslocoService,
    modalAdapters: ModalAdapter[],
    itemService: CostLibraryItemService,
    costTypeService: CosttypeService,
    costLibraryFacade: CostLibrariesFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade
  ) {
    super(
      'spreadsheetRowCell',
      SpreadsheetRowCellCommandNames,
      viewState,
      clipboard,
      undoRedoStack,
      snackbarService,
      translation
    );
    this.viewState = viewState;
    this.clipboard = clipboard;
    this.snackbarService = snackbarService;
    this.translation = translation;
    this._modalAdapters = modalAdapters;
    this._itemService = itemService;
    this._costTypeService = costTypeService;
    this._costLibraryFacade = costLibraryFacade;
  }

  public queryEstimateItemExplorer(state: CommandState, arg?: any): boolean {
    const selection = this.viewState.getSelection();
    let canOpen = false;

    if (selection.isSingleRowSelection || selection.isSingleCell) {
      const row = this.viewState.getActiveRow();
      if (ViewRow.isDataItemRow(row) && row.dataItem instanceof EstimateItem && row.dataItem.isNormalItem) {
        canOpen = true;
      }
    }

    if (state) state.isDisabled = !canOpen;

    return canOpen;
  }

  public executeEstimateItemExplorer(arg?: any): boolean {
    const vrm = this.viewState.viewRecManager as EstimateViewRecManager;

    if (typeof arg !== 'number') 
      arg = -1;

    if (this.queryEstimateItemExplorer(undefined, arg)) {
      const modalAdapter = this._modalAdapters?.firstOrDefault((ma) => ma.id === 'estimateItemExplorer');
      if (modalAdapter) {
        const row = this.viewState.getActiveRow();
        let estimateItem = row.dataItem as EstimateItem;
        let estimateItemCloned = estimateItem.clone(undefined, true);

        modalAdapter.confirmClicked = (estimateItemEdited) => {
          let calculateTotalsPage = this.processChangedEstimateItem(
            estimateItemEdited,
            estimateItem,
            ChangeMethod.Edit
          );
          modalAdapter.hide();

          if (calculateTotalsPage) {
            vrm.calculateTotalsPage();
          }
        };

        modalAdapter.cancelClicked = (estimateItemEdited) => {
          modalAdapter.hide();
        };

        modalAdapter.init(estimateItemCloned);
        modalAdapter.show();

        return true;
      }
    }

    return false;
  }

  private processChangedEstimateItem(
    estimateItemThatWasEdited: EstimateItem,
    estimateItemBeforeEditing: EstimateItem,
    changeMethod: ChangeMethod
  ): boolean {
    const vrm = this.viewState.viewRecManager as EstimateViewRecManager;

    estimateItemBeforeEditing.ensureUnassignedWbsItems();
    estimateItemThatWasEdited.ensureUnassignedWbsItems();

    // Assemble an UndoableChanges object for this editing session
    const trackableChangeUpdate = estimateItemBeforeEditing.getTrackableChangeUpdate(
      estimateItemThatWasEdited,
      changeMethod
    );
    const fieldNamesFromChangesFrom = vrm.getPropertyPathsFromObject(
      EstimateItem.typeId,
      trackableChangeUpdate.fromValues
    );
    const fieldNamesFromChangesTo = vrm.getPropertyPathsFromObject(EstimateItem.typeId, trackableChangeUpdate.toValues);
    const changedFieldNames = FieldUtils.combinePathArrays(fieldNamesFromChangesFrom, fieldNamesFromChangesTo);

    const calculateTotalsPage = vrm.estimateItemFieldChangesEffectTotalsPage(
      estimateItemThatWasEdited,
      changedFieldNames
    );

    estimateItemThatWasEdited.clone(estimateItemBeforeEditing, true);

    vrm.estimateDataAccess.updateItem(
      estimateItemBeforeEditing.typeId,
      estimateItemBeforeEditing,
      '',
      trackableChangeUpdate,
      changeMethod
    );
    EstimateChangeHelper.beforeUpdateItem(trackableChangeUpdate, estimateItemBeforeEditing);

    // DEV: Do this after updateItem because ECH.beforeUpdateItem may delete wbsItemsByCode, making posted TCU w/ empty from/toValues
    //Do not add history entry if both from and to values are empty
    if (changedFieldNames.length && trackableChangeUpdate && (Object.keys(trackableChangeUpdate.fromValues).length !== 0
      || Object.keys(trackableChangeUpdate.toValues).length !== 0)) {
      this.undoRedoStack.addChange(trackableChangeUpdate, vrm.uiContext);
      vrm.trackableChangeHappened(trackableChangeUpdate);
    }

    return calculateTotalsPage;
  }

  public executeFilldown(arg?: any): boolean {
    if (!this.queryFilldown(undefined)) {
      return false;
    }

    this.viewState.filldown(this.transformForFilldown);

    return true;
  }

  public queryFilldown(state: CommandState, arg?: any): boolean {
    const allow = this.viewState.queryFilldown(false);
    if (state) state.isDisabled = !allow;

    return allow;
  }

  public deleteRows(rows: ViewRow[]): RepositoryById<ViewRec> {
    // RepositoryById: we can add the same item multiple times to RepositoryById and it we will only get added once
    const repository = new RepositoryById<ViewRec>();
    rows = rows.filter((row) => ViewRow.isDataItemRow(row));
    rows.forEach((row) => {
      if (row.dataItem) {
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

  // wbs filldow is tricky, so we need a special routine to ensure the lowest wbsite of the hierachy is filled down.
  transformForFilldown(viewRec: ViewRec, value: any, fieldName: string): { value: any; fieldName: string } {
    if (viewRec instanceof EstimateItem || viewRec instanceof EstimateItemParentHeader) {
      const item = viewRec as EstimateItem;
      const wbsItem = item.getLowestWbsAssignmentFromFieldName(fieldName);
      if (wbsItem) {
        // If it is a WBS column, filldown the bottom level wbs because that is the only one that is actually assigned to the item.
        value = wbsItem;
        fieldName = item.getLowestWbsItemsByCodeFieldName(fieldName);
        return { value: value, fieldName: fieldName };
      }
    }

    return undefined;
  }

  public queryDelete(state: CommandState, arg?: any): boolean {
    let canDelete = false;
    const selection = this.viewState.getSelection();
    if (selection.isRowSelection) {
      const rows = this.viewState.getSelectedRows().filter((row) => ViewRow.isDataItemRow(row));
      if (selection.isSingleRowSelection) {
        canDelete =
          rows.filter(
            (row) =>
              !(row.dataItem instanceof EstimateItemParentFooter) && !(row.dataItem instanceof EstimateItemGroupRow)
          ).length > 0;
      } else {
        canDelete = rows.length > 0;
      }
    } else if (selection.isSingleCell) {
      const cells = this.viewState.getSelectedCellIndexes();
      // Select a cell and double click a row header then cells will be undef
      if (!cells || !cells.length || !cells[0]) {
        return canDelete;
      }

      // isSingleCell means cells.length === 1
      const row = this.viewState.viewTable.getRowByIndex(cells[0].rowIndex);
      const col = this.viewState.getColumnAtIndex(cells[0].colIndex);
      if (
        ViewRow.isDataItemRow(row) &&
        row.dataItem instanceof EstimateItem &&
        !(row.dataItem instanceof EstimateItemParentFooter) &&
        !(row.dataItem instanceof EstimateItemGroupRow)
      ) {
        canDelete = row.dataItem.fieldChangeAllowed(col.fieldName, ChangeMethod.CellDelete);
      }
    }

    if (state) state.isDisabled = !canDelete;

    return canDelete;
  }

  public queryClipboardCut(state: CommandState, arg?: any): boolean {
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
      if (
        row &&
        ViewRow.isDataItemRow(row) &&
        row.dataItem instanceof EstimateItem &&
        !(row.dataItem instanceof EstimateItemParentFooter) &&
        !(row.dataItem instanceof EstimateItemGroupRow)
      ) {
        canCut = row.dataItem.fieldChangeAllowed(col.fieldName, ChangeMethod.CellCut);
      }
    }

    if (state) state.isDisabled = !canCut;

    return canCut;
  }

  public executeClipboardCut(arg?: any): boolean {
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
    let actionCompleted = false;
    try {
      const selection = this.viewState.getSelection();

      if (selection.isRowSelection) {
        const rows = this.viewState.getSelectedRows().filter((row) => ViewRow.isDataItemRow(row));
        actionCompleted = this.doClipboardCopyRows(this.clipboard, rows, false);
      } else if (selection.isSingleCell) {
        const cells = this.viewState.getSelectedCellIndexes();
        actionCompleted = this.doClipboardCopyCells(this.clipboard, this.viewState, cells);
      }

      if (actionCompleted) {
        const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
        this.clipboard.viewRecParent = vrm.viewRecParent;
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
            clipboard.addRow(SpreadsheetClipboard.createRowDataEntry(row.index, entity), asText.join('\t'));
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
              value
            );
            //entry.cellData.actualValue = value;
            //entry.cellData.displayValue = value;
            actionCompleted = true;
            clipboard.addCell(entry, this.viewState.getFormattedGridText(row, columnInfo));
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
      if (!cells || !cells.length || !cells[0]) return canCopy;

      if (state) {
        ToolbarHelper.updateCellOverrides(this.translation, state, selection.isSingleCell);
      }

      const row = this.viewState.viewTable.getRowByIndex(cells[0].rowIndex);
      canCopy = row && ViewRow.isDataItemRow(row) && !(row.dataItem instanceof EstimateItemParentFooter);
    }

    if (state) 
      state.isDisabled = !canCopy;

    return canCopy;
  }

  // tslint:disable-next-line: member-ordering
  private static addItemToList(item: EstimateItem, list: EstimateItem[], estimate: Estimate, isRowCut = false) {
    if (!isRowCut) item.id = estimate.getNewRecordId();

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
          member.parentItemId = undefined;
          if (copyAssemblyIds === true) {
            member.assemblyHeaderId = entity.assemblyHeaderId;
            member.assemblyMemberId = entity.assemblyMemberId;
          }
          else {
            member.assemblyHeaderId = undefined;
            member.assemblyMemberId = undefined;
          }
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
            if (!this.clipboard.isRowCut) {
              newHeader.createdOn = createdOn;
              newHeader.lastModifiedOn = createdOn;
            }

            newHeader.assemblyHeaderId = assemblyHeaderId;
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
              if (!this.clipboard.isRowCut) {
                newItem.createdOn = createdOn;
                newItem.lastModifiedOn = createdOn;
              }

              newItem.assemblyMemberId = item.assemblyMemberId;
              newItem.assemblyHeaderId = assemblyHeaderId;
              newItem.parentItemId = newHeader.id;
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
                    if (vrm.trackableChangeHappenedSubject) vrm.trackableChangeHappenedSubject.next(trackableChangeAdd);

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

      if (pasteCompleted) calculateTotalsPage = true;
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
      else if (columnInfo.dataType === DataType.Date) value = FormatParse.parseDate(entryOrString, columnInfo.format);
      else if (columnInfo.dataType === DataType.Boolean)
        value = FormatParse.parseBoolean(entryOrString, columnInfo.format);

      entry = SpreadsheetClipboard.createCellDataEntry(
        selection.ranges[0].row1,
        selection.ranges[0].column1,
        columnInfo.fieldName,
        columnInfo.dataType,
        value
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

  // tslint:disable-next-line: member-ordering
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
            const item = estimate.formulaRepository.getAll().firstOrDefault((item) => item.name === value);
            allowPaste = item !== undefined && item != undefined;
          }
        } else if (destDataType !== copiedCell.dataType) {
          allowPaste = false;
        } else {
          const clipboardCellIsConversionUnit = EstimateItem.isCostItemFieldName(copiedCell.fieldName, CostItem.nameof('conversionUnit'));
          const cifnDest = entity.getCostItemAndFieldName(destFieldName);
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
    return allowPaste;
  }

  // tslint:disable-next-line: member-ordering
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

  // tslint:disable-next-line: member-ordering
  // public fieldNameIsTaxable(entity: EstimatingEntity, fieldName: string): boolean {
  //     let taxableField = false;
  //     if (entity instanceof EstimateItem) {
  //         if (fieldName === EstimateItem.nameof("isTaxable")) {
  //             taxableField = true;
  //         }
  //     }

  //     return taxableField;
  // }

  public queryClipboardPaste(state: CommandState, arg?: any): boolean {
    // assume disabled
    if (state) 
      state.isDisabled = true;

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
      if (!cells) return canPaste;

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
          !(row.dataItem instanceof EstimateItemParentFooter) &&
          estimate.fieldChangeAllowed(fieldName, ChangeMethod.CellPaste);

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
                // tslint:disable-next-line: triple-equals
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

    // Must be Takeoff view
    const viewInfo = this.viewState.getViewInfo();
    // tslint:disable-next-line: triple-equals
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

    // pasting rows
    // Copy/Cut copies id to clipboard, so below is no needed
    /*const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
        const estimateDest = vrm.viewRecParent as Estimate;
        
        if (estimateDest.id !== this.clipboard.viewRecParent.id) {
            return false;
        }*/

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
  // tslint:disable-next-line: member-ordering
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
        if (!containsAssemblyHeader) containsMorethanOneAssemblyItems = true;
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

  public queryRepriceEstimateItem(state: CommandState, arg?: any): boolean {
    let canReprice = false;
    const selection = this.viewState.getSelection();
    if (selection.isRowSelection) {
      const rows = this.viewState.getSelectedRows().filter((row) => ViewRow.isDataItemRow(row));
      if (selection.isSingleRowSelection) {
        canReprice =
          rows.filter(
            (row) =>
              !(row.dataItem instanceof EstimateItemParentFooter) && !(row.dataItem instanceof EstimateItemGroupRow)
          ).length > 0;
      } else {
        let selectedGroupRow = rows.filter((row) => row.dataItem instanceof EstimateItemGroupRow).length > 0;

        if (selectedGroupRow) {
          canReprice = false;
        } else {
          canReprice = true;
        }
      }
    }

    if (state) state.isDisabled = !canReprice;

    return canReprice;
  }

  public executeRepriceEstimateItem(arg?: any): boolean {
    const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
    let estimateItemsForRepricing: EstimateItem[] = [];
    let estimateItemsBeingRepriced: EstimateItem[] = [];
    let data: { repriceMode: RepriceMode, selectedFields: string[] } = { repriceMode: RepriceMode.RepiceEstimateItemsFromCLItems, selectedFields: [] };
    if (typeof arg !== 'number') arg = -1;

    if (this.queryRepriceEstimateItem(undefined, arg)) {
      const modalAdapter = this._modalAdapters?.firstOrDefault((mw) => mw.id === 'repriceModal');
      const selectetdRows = this.viewState.getSelectedRows();
      let calculateTotalsPage = false;
      for (let ix = 0; ix < selectetdRows.length; ix++) {
        let rowData = selectetdRows[ix].dataItem as EstimateItem;
        estimateItemsForRepricing.push(rowData);
        estimateItemsBeingRepriced.push(rowData.clone(undefined, true));
      }
      modalAdapter.confirmClicked = (event: { repriceDetails: RepriceDetails }) => {
        try {

          data.selectedFields = event.repriceDetails.fieldNames;
          event.repriceDetails.estimateItems = estimateItemsForRepricing;
          this.setUserAppData(event.repriceDetails.fieldNames);

          const repriceEstimateItem = new RepriceEstimateItem(this._itemService);
          repriceEstimateItem.applyRepicing(event.repriceDetails).subscribe((result) => {
            if (result) {
              result.repricedItemIds.forEach((repricedItemId) => {
                let estimateItem = result.estimateItems.firstOrDefault((x) => x.id === repricedItemId);
                if (estimateItem) {
                  const estimateItemsBeingEdited = estimateItemsBeingRepriced.firstOrDefault(
                    (x) => x.id === estimateItem.id
                  );
                  let calculateTotalsPageOne = this.processChangedEstimateItem(
                    estimateItem,
                    estimateItemsBeingEdited,
                    ChangeMethod.Reprice
                  );
                  if (calculateTotalsPageOne) calculateTotalsPage = true;
                }
              });
              vrm.estimateDataAccess.batchUpdateBegin();
              this.undoRedoStack.startBlock(vrm.uiContext, ChangeType.Update, ChangeMethod.Reprice);
              const message = this.translation.translate<string>('estimates.snackbar.estimateItemsUpdated', {
                changedCount: result.repricedItemIds.length,
                selectedCount: result.selectedItemIds.length,
              });
              this.showSnackBar(event.repriceDetails.toShowSnackBar, message);
            }
          });
        } finally {
          this.undoRedoStack.endBlock();
          vrm.estimateDataAccess.batchUpdateEnd();
        }

        modalAdapter.hide();

        if (calculateTotalsPage)
          vrm.calculateTotalsPage();
      };

      modalAdapter.cancelClicked = (estimateItemsForRepricing) => {
        modalAdapter.hide();
      };

      modalAdapter.init(this.getUserAppData(data));
      modalAdapter.show();
      return true;
    }
    return false;
  }
  public queryRepriceCostLibraryItem(state: CommandState, arg?: any): boolean {
    let canReprice = false;
    const selection = this.viewState.getSelection();
    if (selection.isRowSelection) {
      const rows = this.viewState.getSelectedRows().filter((row) => ViewRow.isDataItemRow(row));
      if (selection.isSingleRowSelection) {
        canReprice =
          rows.filter(
            (row) =>
              !(row.dataItem instanceof EstimateItemParentFooter) && !(row.dataItem instanceof EstimateItemGroupRow)
          ).length > 0;
      } else {
        let selectedGroupRow = rows.filter((row) => row.dataItem instanceof EstimateItemGroupRow).length > 0;

        if (selectedGroupRow) {
          canReprice = false;
        } else {
          canReprice = true;
        }
      }
    }

    if (state) 
      state.isDisabled = !canReprice;

    return canReprice;
  }

  public executeRepriceCostLibraryItem(arg?: any): boolean {
    const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
    let estimateItemsForRepricing: EstimateItem[] = [];
    let estimateItemsBeingRepriced: EstimateItem[] = [];
    let data: { repriceMode: RepriceMode, selectedFields: string[] } = { repriceMode: RepriceMode.RepiceCLItemsFromEstimateItems, selectedFields: [] };
    if (typeof arg !== 'number') arg = -1;

    if (this.queryRepriceCostLibraryItem(undefined, arg)) {
      const modalAdapter = this._modalAdapters?.firstOrDefault((mw) => mw.id === 'repriceModal');
      const selectetdRows = this.viewState.getSelectedRows();
      // let calculateTotalsPage = false;
      for (let ix = 0; ix < selectetdRows.length; ix++) {
        let rowData = selectetdRows[ix].dataItem as EstimateItem;
        estimateItemsForRepricing.push(rowData);
        estimateItemsBeingRepriced.push(rowData.clone(undefined, true));
      }
      modalAdapter.confirmClicked = (event: { repriceDetails: RepriceDetails }) => {
        try {

          data.selectedFields = event.repriceDetails.fieldNames;
          event.repriceDetails.estimateItems = estimateItemsForRepricing;
          this.setUserAppData(event.repriceDetails.fieldNames);

          const repriceCostLibraryItem = new RepriceCostLibraryItem(this._itemService, this._costTypeService,this._costLibraryFacade, this._modalAdapters);
          //repriceCostLibraryItem.applyCLItemsRepricing(event.repriceEstimateItemDetails);
          repriceCostLibraryItem.getRepricedCLItemsObservable$.subscribe((result) => {
            const message = this.translation.translate<string>('estimates.snackbar.costLibraryItemsUpdated', {
              changedCount: result.repricedItemIds.length,
              selectedCount: result.selectedItemIds.length,
            });
            if(result.costTypesToAdd){
              this._itemService.updateItemsByIds(result.costTypesToAdd).subscribe(costTypes=>{
                this.costLibraryItemUpdate(event.repriceDetails.toShowSnackBar , message,result.itemsToUpdate);
              });
            }else{
               this.costLibraryItemUpdate(event.repriceDetails.toShowSnackBar , message,result.itemsToUpdate);
            }
          });
          repriceCostLibraryItem.repriceCostLibraryItem(event.repriceDetails);
        } finally {
        }

        modalAdapter.hide();
        // if (calculateTotalsPage) vrm.calculateTotalsPage();
      };

      modalAdapter.cancelClicked = (estimateItemsForRepricing) => {
        modalAdapter.hide();
      };

      modalAdapter.init(this.getUserAppData(data));
      modalAdapter.show();
      return true;
    }
    return false;
  }

  private showSnackBar(toShowSnackBar: boolean, message: string) {
    if (toShowSnackBar && this.snackbarService) {
      this.snackbarService.show('twineworkspace-estimates', SnackbarEntryMessageType.Success, message, SnackbarEntryActionType.None);
    }
  }

  private costLibraryItemUpdate(toShowSnackBar: boolean, message: string, itemsToUpdate: any){
    if (itemsToUpdate) {
      this._itemService.updateItemsByIds(itemsToUpdate).subscribe((items) => {
        this.showSnackBar(toShowSnackBar, message);
      });
    } else {
      this.showSnackBar(toShowSnackBar, message);
    }
  }
  setUserAppData(fieldNames: string[]) {
    if (!this.userAppData.value)
      this.userAppData.value = {
        estimateTakeoffItemsPickWindow: undefined,
        settings: {},
        repriceEstimateItemsSelections: [],
      };

    if (!this.userAppData.value.repriceEstimateItemsSelections) {
      this.userAppData.value.repriceEstimateItemsSelections = [];
    }

    this.userAppData.value.repriceEstimateItemsSelections = fieldNames;
    this.applicationSettingsFacade.saveUserAppSettings(this.userAppData.toDto());
  }

  getUserAppData(data: { repriceMode: RepriceMode, selectedFields: string[] }) {
    this.applicationSettingsFacade.userAppData$.subscribe((userAppDataDto) => {
      if (userAppDataDto) {
        this.userAppData.loadFromDto(userAppDataDto);
        if (this.userAppData.value?.repriceEstimateItemsSelections) {
          data.selectedFields = this.userAppData.value.repriceEstimateItemsSelections;
        }
      }
    });
    return data;
  }

}
