import {
  SnackbarService,
  ViewState,
  ModalAdapter,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
  CommandRouter,
  CommandExecuter,
  CommandState,
  ViewInfoKeys,
  UserAppSettingManager,
} from '@hcworkspace/ecui/ui-common';
import { ErrorMessageUtils, FieldPath, JsonPatch, UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { ChangeMethod, ChangeType } from '@hcworkspace/ecui/utils-common-model';

import { ViewRow } from '@hcworkspace/ecui/ui-common';
import { EstimateItem, EstimateItemGroupRow, EstimateItemParentFooter } from '../../../data/estimate-item';
import { EstimateViewRecManager } from '../../../data/EstimateViewRecManager';
import { TranslocoService } from '@jsverse/transloco';
import {
  CostLibrary,
  CostLibraryItemService,
  ItemsPatchChunk,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostCategory } from '@hcworkspace/ecui/shared/cost-types/model';
import { RepriceEstimateItem } from '../../reprice/helpers/reprice-estimate-item';
import { RepriceDetails } from '../../reprice/helpers/reprice-details';
import { RepriceCostLibraryItem } from '../../reprice/helpers/RepriceCostLibraryItem';
import { RepriceMode } from '../../reprice/helpers/reprice-mode';
import { UserDataModelValue } from '@hcworkspace/ecui/ui-common-model';
import { EstimateChangeHelper } from '../helpers/EstimateChangeHelper';
import { EstimateItemCommandNames } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { Pass } from '../../../data/pass';
import { WbsChooser } from '../helpers/WbsChooser';
import { CostItem } from '../../../data/cost-item';
import { ChooseCrewResult } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { UserAppSettingsReprice } from '@hcworkspace/ecui/ui-common-model';
import { SpreadsheetRowCellCommandNames } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { WbsItem } from '../../../data/wbs-hierarchy-type-item';
import { UpdateEstimateItemsFromLinkedMeasurementsCommand } from './update-from-linked-measurements/update-estimateitems-from-linked-measurements-command';
import { EnvironmentInjector, inject } from '@angular/core';
import { EstimateItemPassModifier } from '../estimate-item-pass-modifier';
import { ModalAdapterIds } from '../modal-adapter-ids';
import { TakeoffCalculatorService } from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { map, take } from 'rxjs/operators';
import { Observable, ReplaySubject } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

interface ItemsBatchUpdateRequestCounts {
  costLibraryItemsTotalCount: number;
  costLibraryItemsWithCostItemsAddedCount: number;
  costLibraryItemsWithPatchesCount: number;
  repricedItemIdsCount: number;
  selectedItemIdsCount: number;
}

export class EstimateItemCommandExecuter extends CommandExecuter {
  private readonly _modalAdapters: ModalAdapter[];
  private _itemService: CostLibraryItemService;
  private costLibraries: CostLibrary[];
  private environmentInjector = inject(EnvironmentInjector); // Helps with the injection of services in commands.

  getRepricedCLItemsSubject: ReplaySubject<RepriceDetails>;
  getRepricedEstItemsSubject: ReplaySubject<RepriceDetails>;

  constructor(
    public commandRouter: CommandRouter,
    public viewState: ViewState,
    public undoRedoStack: UndoRedoStack,
    public snackbarService: SnackbarService,
    public takeoffCalculatorService: TakeoffCalculatorService,
    public translation: TranslocoService,
    modalAdapters: ModalAdapter[],
    public userAppSettingManager: UserAppSettingManager,
    itemService: CostLibraryItemService,
    costLibraries: CostLibrary[]
  ) {
    super('estimateItem', EstimateItemCommandNames);

    this._modalAdapters = modalAdapters;
    this._itemService = itemService;
    this.costLibraries = costLibraries;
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

    if (state) {
      state.isDisabled = !canOpen;

      const viewInfo = this.viewState.getViewInfo();
      if (
        viewInfo.key === ViewInfoKeys.TotalsPage ||
        viewInfo.key === ViewInfoKeys.TotalsPageLedger ||
        viewInfo.key === ViewInfoKeys.WbsItems
      ) {
        state.isHidden = !canOpen;
      }
    }

    return canOpen;
  }

  public executeEstimateItemExplorer(arg?: any): boolean {
    const vrm = this.viewState.viewRecManager as EstimateViewRecManager;

    if (this.queryEstimateItemExplorer(undefined, arg)) {
      const modalAdapter = this._modalAdapters?.find((ma) => ma.id === 'estimateItemExplorer');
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

  processChangedEstimateItem(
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
    const changedFieldNames = FieldPath.combinePathArrays(fieldNamesFromChangesFrom, fieldNamesFromChangesTo);

    if (changedFieldNames.includes(EstimateItem.nameof('takeoffQuantity'))) {
      const pass = estimateItemThatWasEdited.addEditPass(
        estimateItemBeforeEditing.takeoffQuantity,
        estimateItemBeforeEditing.takeoffUnit,
        estimateItemThatWasEdited.takeoffQuantity,
        estimateItemThatWasEdited.takeoffUnit
      );
      const passKey = Pass.composePassNumberFieldName(pass.passNumber);

      trackableChangeUpdate.toValues[EstimateItem.nameof('passesByNumber')] = { [passKey]: pass };
    }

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
    if (
      changedFieldNames.length &&
      trackableChangeUpdate &&
      (Object.keys(trackableChangeUpdate.fromValues).length !== 0 ||
        Object.keys(trackableChangeUpdate.toValues).length !== 0)
    ) {
      this.undoRedoStack.addChange(trackableChangeUpdate, vrm.uiContext);
      vrm.trackableChangeHappened(trackableChangeUpdate);
    }

    return calculateTotalsPage;
  }

  public queryRepriceEstimateItem(state: CommandState, arg?: any): boolean {
    let canReprice = false;
    let costLibraries = this.costLibraries.filter((costLibrary) => costLibrary.isOnline === true);

    // feature unavailable until costLibraries has loaded
    if (costLibraries?.length) {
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
    }

    if (state) {
      state.isDisabled = !canReprice;

      const viewInfo = this.viewState.getViewInfo();
      if (
        viewInfo.key === ViewInfoKeys.TotalsPage ||
        viewInfo.key === ViewInfoKeys.TotalsPageLedger ||
        viewInfo.key === ViewInfoKeys.WbsItems
      ) {
        state.isHidden = canReprice;
        canReprice = false;
      }
    }

    return canReprice;
  }

  showErrorSnackbar(error: HttpErrorResponse) {
    let errorMessage = this.translation.translate('errorMessageForServiceFailures.updatingItems');
    if (error instanceof HttpErrorResponse) {
      const status = ErrorMessageUtils.getStatusTextFromHttpErrorResponse(this.translation, error);
      if (status) {
        errorMessage += ': ' + status;
      }
    }

    this.showSnackBar(true, errorMessage, SnackbarEntryMessageType.Error);
  }

  public executeRepriceEstimateItem(arg?: any): boolean {
    const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
    const estimate = vrm.estimate;
    const onlineCostLibraries = this.costLibraries.filter((costLibrary) => costLibrary.isOnline === true);

    let estimateItemsForRepricing: EstimateItem[] = [];
    let estimateItemsBeingRepriced: EstimateItem[] = [];
    let data: { repriceMode: RepriceMode; costLibraries: CostLibrary[]; selectedFields: string[] } = {
      repriceMode: RepriceMode.RepriceEstimateItemsFromCLItems,
      costLibraries: onlineCostLibraries,
      selectedFields: [],
    };

    if (onlineCostLibraries?.length && this.queryRepriceEstimateItem(undefined, arg)) {
      const modalAdapter = this._modalAdapters?.find((mw) => mw.id === 'repriceModal');
      const selectetdRows = this.viewState.getSelectedRows();
      for (let ix = 0; ix < selectetdRows.length; ix++) {
        let rowData = selectetdRows[ix].dataItem as EstimateItem;
        estimateItemsForRepricing.push(rowData);
        estimateItemsBeingRepriced.push(rowData.clone(undefined, true));
      }

      modalAdapter.confirmClicked = (event: { repriceDetails: RepriceDetails }) => {
        data.selectedFields = event.repriceDetails.fieldNames;
        event.repriceDetails.estimateItems = estimateItemsForRepricing;
        this.saveUserSettingsRepriceFields(event.repriceDetails.fieldNames);

        const repriceEstimateItem = new RepriceEstimateItem(this._itemService, this._modalAdapters, this.translation);
        this.getRepricedEstItemsSubject = new ReplaySubject<RepriceDetails>(1);
        const getRepricedEstItemsObservable$ = this.getRepricedEstItemsSubject.asObservable();

        getRepricedEstItemsObservable$.pipe(take(1)).subscribe((result) => {
          if (result) {
            if (result.error) {
              this.showErrorSnackbar(result.error);
            } else {
              let calculateTotalsPage = false;
              try {
                vrm.estimateDataAccess.batchUpdateBegin();
                this.undoRedoStack.startBlock(vrm.uiContext, ChangeType.Update, ChangeMethod.Reprice);

                result.repricedItemIds.forEach((repricedItemId) => {
                  let estimateItem = result.estimateItems.find((x) => x.id === repricedItemId);
                  if (estimateItem) {
                    const estimateItemsBeingEdited = estimateItemsBeingRepriced.find((x) => x.id === estimateItem.id);
                    let calculateTotalsPageOne = this.processChangedEstimateItem(
                      estimateItem,
                      estimateItemsBeingEdited,
                      ChangeMethod.Reprice
                    );
                    if (calculateTotalsPageOne) calculateTotalsPage = true;
                  }
                });
              } finally {
                this.undoRedoStack.endBlock();
                vrm.estimateDataAccess.batchUpdateEnd();
              }

              if (calculateTotalsPage) vrm.calculateTotalsPage();

              const message = this.translation.translate<string>('estimates.snackbar.estimateItemsUpdated', {
                changedCount: result.repricedItemIds.length,
                selectedCount: result.selectedItemIds.length,
              });

              this.showSnackBar(event.repriceDetails.toShowSnackBar, message);
            }
          }
        });

        repriceEstimateItem.applyRepricing(event.repriceDetails, this.getRepricedEstItemsSubject, this.costLibraries);

        modalAdapter.hide();
      };

      modalAdapter.cancelClicked = (unused) => {
        modalAdapter.hide();
      };

      this.getUserSettingsRepriceFields().subscribe((fields: string[]) => {
        data.selectedFields = fields;
        modalAdapter.init(data);
        modalAdapter.show();
      });

      return true;
    }

    return false;
  }

  public queryRepriceCostLibraryItem(state: CommandState, arg?: any): boolean {
    const onlineCostLibraries = this.costLibraries.filter((costLibrary) => costLibrary.isOnline === true);
    let canReprice = false;

    // feature unavailable until these have loaded
    if (onlineCostLibraries.length) {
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
    }

    if (state) {
      state.isDisabled = !canReprice;

      const viewInfo = this.viewState.getViewInfo();
      if (
        viewInfo.key === ViewInfoKeys.TotalsPage ||
        viewInfo.key === ViewInfoKeys.TotalsPageLedger ||
        viewInfo.key === ViewInfoKeys.WbsItems
      ) {
        state.isHidden = canReprice;
      }
    }

    return canReprice;
  }

  public executeRepriceCostLibraryItem(arg?: any): boolean {
    const estimateViewRecManager = this.viewState.viewRecManager as EstimateViewRecManager;
    const estimate = estimateViewRecManager.estimate;
    const onlineCostLibraries = this.costLibraries.filter((costLibrary) => costLibrary.isOnline === true);
    let estimateItemsForRepricing: EstimateItem[] = [];
    let estimateItemsBeingRepriced: EstimateItem[] = [];
    let data: { repriceMode: RepriceMode; costLibraries: CostLibrary[]; selectedFields: string[] } = {
      repriceMode: RepriceMode.RepriceCLItemsFromEstimateItems,
      costLibraries: onlineCostLibraries,
      selectedFields: [],
    };

    if (onlineCostLibraries?.length && this.queryRepriceCostLibraryItem(undefined, arg)) {
      const modalAdapter = this._modalAdapters?.find((mw) => mw.id === 'repriceModal');
      const selectetdRows = this.viewState.getSelectedRows();

      for (let ix = 0; ix < selectetdRows.length; ix++) {
        let rowData = selectetdRows[ix].dataItem as EstimateItem;
        estimateItemsForRepricing.push(rowData);
        estimateItemsBeingRepriced.push(rowData.clone(undefined, true));
      }

      modalAdapter.confirmClicked = (event: { repriceDetails: RepriceDetails }) => {
        data.selectedFields = event.repriceDetails.fieldNames;
        event.repriceDetails.estimateItems = estimateItemsForRepricing;
        this.saveUserSettingsRepriceFields(event.repriceDetails.fieldNames);

        const repriceCostLibraryItem = new RepriceCostLibraryItem(
          this._itemService,
          this._modalAdapters,
          this.translation
        );

        this.getRepricedCLItemsSubject = new ReplaySubject<RepriceDetails>(1);
        const getRepricedCLItemsObservable$ = this.getRepricedCLItemsSubject.asObservable();

        getRepricedCLItemsObservable$.pipe(take(1)).subscribe((result) => {
          if (result.error) {
            this.showErrorSnackbar(result.error);
          } else {
            this.costLibraryItemsBatchUpdate(
              result.costTypesToAdd,
              result.itemsToUpdate,
              result.repricedItemIds.length,
              result.selectedItemIds.length,
              event.repriceDetails.toShowSnackBar
            );
          }
        });

        repriceCostLibraryItem.applyRepricing(
          event.repriceDetails,
          this.getRepricedCLItemsSubject,
          estimate,
          this.costLibraries
        );

        modalAdapter.hide();
      };

      modalAdapter.cancelClicked = (unused) => {
        modalAdapter.hide();
      };

      this.getUserSettingsRepriceFields().subscribe((fields: string[]) => {
        data.selectedFields = fields;
        modalAdapter.init(data);
        modalAdapter.show();
      });

      return true;
    }

    return false;
  }

  public queryUpdateEstimateItemsFromLinkedMeasurements(state: CommandState, arg?: any): boolean {
    const confirmLongOperationModal = this._modalAdapters.find(
      (ma) => ma.id === ModalAdapterIds.UpdateFromLinkedMeasurementsConfirmModal
    );

    const command = new UpdateEstimateItemsFromLinkedMeasurementsCommand(
      this.viewState,
      this.undoRedoStack,
      this.translation,
      this.snackbarService,
      this.takeoffCalculatorService,
      (this.viewState.viewRecManager as EstimateViewRecManager).estimateDataAccess,
      null,
      new EstimateItemPassModifier(),
      confirmLongOperationModal,
      this.environmentInjector
    );

    return command.queryCommand(state, arg);
  }

  public executeUpdateEstimateItemsFromLinkedMeasurements(arg?: any): boolean {
    const confirmLongOperationModal = this._modalAdapters.find(
      (ma) => ma.id === ModalAdapterIds.UpdateFromLinkedMeasurementsConfirmModal
    );

    const command = new UpdateEstimateItemsFromLinkedMeasurementsCommand(
      this.viewState,
      this.undoRedoStack,
      this.translation,
      this.snackbarService,
      this.takeoffCalculatorService,
      (this.viewState.viewRecManager as EstimateViewRecManager).estimateDataAccess,
      null,
      new EstimateItemPassModifier(),
      confirmLongOperationModal,
      this.environmentInjector
    );

    return command.executeCommand(arg);
  }

  public costLibraryItemsBatchUpdate(
    costItemsToAdd: { [itemId: string]: JsonPatch },
    itemsToUpdate: { [itemId: string]: JsonPatch },
    repricedItemIdsCount: number,
    selectedItemIdsCount: number,
    showSnackBar: boolean
  ) {
    let costlibraryItemIdsWithCostTypesAdded: string[] = [];
    let costlibraryItemIdsWithPatches: string[] = [];
    if (costItemsToAdd) {
      costlibraryItemIdsWithCostTypesAdded = Object.keys(costItemsToAdd);
    }
    if (itemsToUpdate) {
      costlibraryItemIdsWithPatches = Object.keys(itemsToUpdate);
    }
    // Combine the two arrays, remove duplicates
    const combinedItemIds = [...costlibraryItemIdsWithCostTypesAdded, ...costlibraryItemIdsWithPatches];
    const costLibraryItemIds = Array.from(new Set(combinedItemIds));

    const batchUpdateCounts: ItemsBatchUpdateRequestCounts = {
      costLibraryItemsTotalCount: costLibraryItemIds.length,
      costLibraryItemsWithCostItemsAddedCount: costlibraryItemIdsWithCostTypesAdded.length,
      costLibraryItemsWithPatchesCount: costlibraryItemIdsWithPatches.length,
      repricedItemIdsCount: repricedItemIdsCount,
      selectedItemIdsCount: selectedItemIdsCount,
    };

    if (batchUpdateCounts.costLibraryItemsWithCostItemsAddedCount > 0) {
      this._itemService.patchItems(costItemsToAdd).subscribe({
        next: (requestChunks) => {
          const failedCount = this.getFailedItemsCountFromChunks(requestChunks);

          if (failedCount == 0) {
            if (batchUpdateCounts.costLibraryItemsWithPatchesCount > 0) {
              // Both cost types and other properties to update
              this.patchItemsRequest(itemsToUpdate, showSnackBar, batchUpdateCounts);
            } else {
              // Only the items cost types were updated, show the message based on the estimate item selection counts
              this.showCostLibraryItemsBatchUpdateSuccessSnackbar(
                showSnackBar,
                batchUpdateCounts.repricedItemIdsCount,
                batchUpdateCounts.selectedItemIdsCount
              );
            }
          } else {
            // Some item cost types failed to be updated, show the message
            const costTypesFailureMessage = this.translation.translate<string>(
              'estimates.snackbar.costLibraryItemsBatchUpdateFirstRequestPartialFailure',
              {
                failedCount: failedCount,
                totalCount: batchUpdateCounts.costLibraryItemsTotalCount,
              }
            );
            this.showSnackBar(showSnackBar, costTypesFailureMessage, SnackbarEntryMessageType.Error);
          }
        },
        error: (error) => {
          const message = this.translation.translate<string>(
            'estimates.snackbar.costLibraryItemsBatchUpdateCompleteFailure',
            {
              errorMessage: error?.message,
            }
          );
          this.showSnackBar(showSnackBar, message, SnackbarEntryMessageType.Error);
        },
      });
    } else {
      // No cost types to add, proceed with items update
      if (batchUpdateCounts.costLibraryItemsWithPatchesCount > 0) {
        this.patchItemsRequest(itemsToUpdate, showSnackBar, batchUpdateCounts);
      } else {
        // Nothing to update, show the message based on the estimate item selection counts
        this.showCostLibraryItemsBatchUpdateSuccessSnackbar(
          showSnackBar,
          batchUpdateCounts.repricedItemIdsCount,
          batchUpdateCounts.selectedItemIdsCount
        );
      }
    }
  }

  private patchItemsRequest(
    patches: { [itemId: string]: JsonPatch },
    showSnackBar: boolean,
    batchUpdateCounts: ItemsBatchUpdateRequestCounts
  ) {
    this._itemService.patchItems(patches).subscribe({
      next: (requestChunks) => {
        const failedCount = this.getFailedItemsCountFromChunks(requestChunks);
        if (showSnackBar) {
          if (failedCount == 0) {
            // Success, show the message based on the estimate item selection counts
            this.showCostLibraryItemsBatchUpdateSuccessSnackbar(
              showSnackBar,
              batchUpdateCounts.repricedItemIdsCount,
              batchUpdateCounts.selectedItemIdsCount
            );
          } else {
            if (batchUpdateCounts.costLibraryItemsWithCostItemsAddedCount > 0) {
              // Cost types were previously added, so it is a partial failure
              const message = this.translation.translate<string>(
                'estimates.snackbar.costLibraryItemsBatchUpdateSecondRequestFailure',
                {
                  failedCount: failedCount,
                  totalCount: batchUpdateCounts.costLibraryItemsTotalCount,
                }
              );
              this.showSnackBar(showSnackBar, message, SnackbarEntryMessageType.Error);
            } else {
              // No cost types were previously added, so it is a partial failure
              const message = this.translation.translate<string>(
                'estimates.snackbar.costLibraryItemsBatchUpdateFirstRequestPartialFailure',
                {
                  failedCount: failedCount,
                  totalCount: batchUpdateCounts.costLibraryItemsTotalCount,
                }
              );
              this.showSnackBar(showSnackBar, message, SnackbarEntryMessageType.Error);
            }
          }
        }
      },
      error: (error) => {
        if (showSnackBar) {
          if (batchUpdateCounts.costLibraryItemsWithCostItemsAddedCount > 0) {
            // Cost types were added, so it is a partial failure
            const message = this.translation.translate<string>(
              'estimates.snackbar.costLibraryItemsBatchUpdateFirstRequestPartialFailure',
              {
                failedCount: batchUpdateCounts.costLibraryItemsWithPatchesCount,
                totalCount: batchUpdateCounts.costLibraryItemsTotalCount,
              }
            );
            this.showSnackBar(showSnackBar, message, SnackbarEntryMessageType.Error);
          } else {
            // No cost types were previously added, show the error message
            const message = this.translation.translate<string>(
              'estimates.snackbar.costLibraryItemsBatchUpdateCompleteFailure',
              {
                errorMessage: error?.message,
              }
            );
            this.showSnackBar(showSnackBar, message, SnackbarEntryMessageType.Error);
          }
        }
      },
    });
  }

  private getFailedItemsCountFromChunks(requestChunks: ItemsPatchChunk[]): number {
    let failedCount = 0;
    requestChunks.forEach((chunk) => {
      if (chunk.errorMessage) {
        failedCount += chunk.chunkSize;
      }
    });
    return failedCount;
  }

  private showCostLibraryItemsBatchUpdateSuccessSnackbar(
    showSnackBar: boolean,
    changedCount: number,
    selectedCount: number
  ) {
    if (showSnackBar) {
      const message = this.translation.translate<string>('estimates.snackbar.costLibraryItemsUpdated', {
        changedCount,
        selectedCount,
      });
      this.showSnackBar(showSnackBar, message);
    }
  }

  private showSnackBar(
    toShowSnackBar: boolean,
    message: string,
    messageType: SnackbarEntryMessageType = SnackbarEntryMessageType.Success
  ) {
    if (toShowSnackBar && this.snackbarService) {
      this.snackbarService.show('twineworkspace-estimates', messageType, message, SnackbarEntryActionType.None);
    }
  }

  saveUserSettingsRepriceFields(fieldNames: string[]) {
    this.userAppSettingManager.setSettingByKeys(
      fieldNames,
      FieldPath.nameof<UserDataModelValue>('reprice'),
      FieldPath.nameof<UserAppSettingsReprice>('selectedEstimateItemFieldNames')
    );
  }

  getUserSettingsRepriceFields(): Observable<string[]> {
    return this.userAppSettingManager
      .getSettingByKeys(
        FieldPath.nameof<UserDataModelValue>('reprice'),
        FieldPath.nameof<UserAppSettingsReprice>('selectedEstimateItemFieldNames')
      )
      .pipe(
        take(1),
        map((fields: string[]) => {
          return Array.isArray(fields) ? [...fields] : [];
        })
      );
  }

  //callbacks from choose box
  private isChoosable(
    item: object,
    fieldName: string
  ): { isChoosableColumn: boolean; canOpenChooser: boolean; isReadOnly: boolean } {
    const obj = { isChoosableColumn: false, canOpenChooser: false, isReadOnly: false };

    if (item instanceof EstimateItem) {
      const wifn = item.getWbsItemAndFieldName(fieldName);
      if (wifn) {
        obj.isChoosableColumn = true;
        obj.canOpenChooser = !(item instanceof EstimateItemParentFooter);
        obj.isReadOnly = item.fieldChangeAllowed(fieldName, ChangeMethod.SelectFromList);
      } else if (
        EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof('code')) ||
        EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof('nameFromCode'))
      ) {
        const cit = item.getCostItemAndTypeFromFieldName(fieldName);
        const costCategory = cit?.costType?.costCategory;

        if (costCategory == CostCategory.Labor || costCategory == CostCategory.Equipment) {
          obj.isChoosableColumn = true;
          obj.canOpenChooser = true;
          obj.isReadOnly = false;
        }
      }
    }

    return obj;
  }

  //=============================================================================
  // queryChooseBox: Query handler for ChooseBox
  //=============================================================================
  public queryChooseBox(state: CommandState, arg?: any): boolean {
    const selection = this.viewState.getSelection();
    let canOpen = false;

    if (selection.isSingleCell) {
      const rowAndCol = this.viewState.getFocusCellData();
      if (rowAndCol && ViewRow.isDataItemRow(rowAndCol.row)) {
        const estimateItem = rowAndCol.row.dataItem as EstimateItem;
        if (estimateItem instanceof EstimateItem && (estimateItem.isNormalItem || estimateItem.isCombinedTotalItem)) {
          const columnInfo = rowAndCol.columnInfo;
          const isCostCodeField = EstimateItem.isCostItemFieldName(
            columnInfo.fieldName,
            FieldPath.nameof<CostItem>('code')
          );
          const isCostCodeByNameField = EstimateItem.isCostItemFieldName(
            columnInfo.fieldName,
            FieldPath.nameof<CostItem>('nameFromCode')
          );

          if (!(isCostCodeField || isCostCodeByNameField)) {
            if (this.isChoosable && this.isChoosable(estimateItem, columnInfo.fieldName).canOpenChooser) {
              canOpen = true;
            }
          }
        }
      }
    }

    if (state) {
      state.isDisabled = !canOpen;
    }

    return canOpen;
  }

  //=============================================================================
  // executeChooseBox : Execute handler for ChooseBox
  //=============================================================================
  public executeChooseBox(arg?: any): boolean {
    const estimateViewRecManager = this.viewState.viewRecManager as EstimateViewRecManager;
    const estimate = estimateViewRecManager.estimate;

    if (this.queryChooseBox(undefined)) {
      const modalAdapter = this._modalAdapters?.find((ma) => ma.id === 'chooseBox');
      if (modalAdapter) {
        const rowAndCol = this.viewState.getFocusCellData();
        if (rowAndCol && ViewRow.isDataItemRow(rowAndCol.row)) {
          const wbsChooser = new WbsChooser(this.translation, estimateViewRecManager);
          const estimateItem = rowAndCol.row.dataItem as EstimateItem;

          wbsChooser.estimate = estimate;
          if (estimateItem instanceof EstimateItem && (estimateItem.isNormalItem || estimateItem.isCombinedTotalItem)) {
            const columnInfo = rowAndCol.columnInfo;
            const chooseBoxData = wbsChooser.getChooseBoxData(estimateItem, columnInfo.fieldName, undefined);

            modalAdapter.confirmClicked = (value) => {
              wbsChooser.chooseBoxAccept(chooseBoxData);
              estimate.updateAlternateActivation(undefined);
              estimateViewRecManager.calculateTotalsPage();
              // in case there are items visible whose isActive state has changed
              this.viewState.invalidateGrid();

              const viewInfo = this.viewState.getViewInfo();
              if (viewInfo.key !== ViewInfoKeys.Takeoff) {
                this.commandRouter.execute(SpreadsheetRowCellCommandNames.Refresh);
              }

              modalAdapter.hide();
            };

            modalAdapter.cancelClicked = (value) => {
              this.viewState.setFocusOnGrid();

              modalAdapter.hide();
            };

            modalAdapter.init({
              chooseBoxData: chooseBoxData,
              chooseBoxSelection: wbsChooser.chooseBoxSelection,
              chooseBoxAccept: wbsChooser.chooseBoxAccept,
            });
            modalAdapter.show();
          }
        }
        return true;
      }
    }

    return false;
  }

  //=============================================================================
  // queryChooseCrew: Query handler for ChooseCrew
  //=============================================================================
  public queryChooseCrew(state: CommandState, arg?: any): boolean {
    const selection = this.viewState.getSelection();
    let canOpen = false;

    if (selection.isSingleCell) {
      const rowAndCol = this.viewState.getFocusCellData();

      if (rowAndCol && ViewRow.isDataItemRow(rowAndCol.row)) {
        const estimateItem = rowAndCol.row.dataItem as EstimateItem;
        if (estimateItem instanceof EstimateItem && (estimateItem.isNormalItem || estimateItem.isCombinedTotalItem)) {
          const columnInfo = rowAndCol.columnInfo;
          const cifn = estimateItem.getCostItemAndFieldName(columnInfo.fieldName);
          if (
            cifn &&
            (cifn.fieldName === FieldPath.nameof<CostItem>('code') ||
              cifn.fieldName === FieldPath.nameof<CostItem>('nameFromCode'))
          ) {
            canOpen = cifn.costItem?.costType?.costCategory === CostCategory.Labor;
          }
        }
      }
    }

    if (state) {
      state.isDisabled = !canOpen;
    }

    return canOpen;
  }

  //=============================================================================
  // executeChooseCrew: executeChooseCrew :Execute handler for ChooseCrew
  //=============================================================================
  public executeChooseCrew(arg?: any): boolean {
    if (this.queryChooseCrew(undefined)) {
      const modalAdapter = this._modalAdapters?.find((ma) => ma.id === 'chooseCrew');
      if (modalAdapter) {
        const rowAndCol = this.viewState.getFocusCellData();
        const estimateItem = rowAndCol.row.dataItem as EstimateItem;
        const columnInfo = rowAndCol.columnInfo;
        const cit = estimateItem.getCostItemAndTypeFromFieldName(columnInfo.fieldName);
        if (cit) {
          let costItem = cit.costItem;

          modalAdapter.confirmClicked = (result: ChooseCrewResult) => {
            const estimateItemBefore = estimateItem.clone(undefined, true);
            const estimateViewRecManager = this.viewState.viewRecManager as EstimateViewRecManager;

            if (!costItem) {
              costItem = estimateItem.createCostItem(cit.costType);
            }

            if (costItem) {
              // update the crew and rate and recalc
              if (result.crewCode) {
                costItem.code = result.crewCode;

                // update the labor rate and recalc
                const rateFieldName = EstimateItem.composeCostItemFieldName(costItem, CostItem.nameof('rate'));
                const oldValue = costItem.rate;
                const newValue = result.rate;
                costItem.rate = newValue;
                estimateItem.recalcOnFieldChange(rateFieldName, oldValue, newValue);
              } else {
                //blank out the crew code, but leave the existing rate
                costItem.code = '';
              }

              costItem.rateTableDatabaseId = result.databaseId;
              costItem.rateTableName = result.rateTableName;
              costItem.rateTableColumnName = result.rateTableColumnName;

              // create history and save changes
              const calculateTotalsPage = this.processChangedEstimateItem(
                estimateItem,
                estimateItemBefore,
                ChangeMethod.Edit
              );

              if (calculateTotalsPage) {
                estimateViewRecManager.calculateTotalsPage();
              }
            }

            modalAdapter.hide();
          };

          modalAdapter.cancelClicked = (value) => {
            this.viewState.setFocusOnGrid();

            modalAdapter.hide();
          };

          modalAdapter.init(
            costItem ?? { code: '', rateTableDatabaseId: '', rateTableName: '', rateTableColumnName: '' }
          );
          modalAdapter.show();

          return true;
        }
      }
    }

    return false;
  }

  getFocusCellEstimateItemAndWbsItem(): { estimateItem: EstimateItem; wbsItem: WbsItem } | undefined {
    const rowAndCol = this.viewState.getFocusCellData();
    if (rowAndCol && ViewRow.isDataItemRow(rowAndCol.row)) {
      const estimateItem = rowAndCol.row.dataItem as EstimateItem;
      if (estimateItem instanceof EstimateItem && !(estimateItem instanceof EstimateItemParentFooter)) {
        const wiwt = estimateItem.getWbsItemAndTypeFromFieldName(rowAndCol.columnInfo.fieldName);
        if (wiwt?.wbsType) {
          const wbsHierarchy = wiwt?.wbsType.wbsHierarchy;
          const wbsTypeLowest = wbsHierarchy.wbsTypes.last();
          if (wbsTypeLowest) {
            let bottomWbsItem = estimateItem.wbsItemsByCode[wbsTypeLowest.code];
            if (!bottomWbsItem) {
              bottomWbsItem = wbsTypeLowest.unassignedWbsItem;
            }

            return { estimateItem: estimateItem, wbsItem: bottomWbsItem };
          }
        }
      }
    }

    return undefined;
  }

  //=============================================================================
  // queryChooseWbsItem: Query handler for ChooseWbsItem
  //=============================================================================
  public queryChooseWbsItem(state: CommandState, arg?: any): boolean {
    const selection = this.viewState.getSelection();
    let canOpen = false;

    if (selection.isSingleCell) {
      const wbsCell = this.getFocusCellEstimateItemAndWbsItem();
      canOpen = !!wbsCell;
    }

    if (state) {
      state.isDisabled = !canOpen;
    }

    return canOpen;
  }

  //=============================================================================
  // executeChooseWbsItem : Execute handler for ChooseWbsItem
  //=============================================================================
  public executeChooseWbsItem(arg?: any): boolean {
    const estimateViewRecManager = this.viewState.viewRecManager as EstimateViewRecManager;
    const estimate = estimateViewRecManager.estimate;

    if (this.queryChooseBox(undefined)) {
      const modalAdapter = this._modalAdapters?.find((ma) => ma.id === 'chooseWbsItem');
      if (modalAdapter) {
        const wbsCell = this.getFocusCellEstimateItemAndWbsItem();

        if (wbsCell?.wbsItem?.wbsType?.wbsHierarchy) {
          const wbsType = wbsCell.wbsItem.wbsType;

          modalAdapter.confirmClicked = (wbsItemId) => {
            const estimateItem = wbsCell.estimateItem;
            let wbsItem: WbsItem | undefined;
            if (!wbsItemId) {
              wbsItem = wbsType.unassignedWbsItem;
            } else {
              wbsItem = estimateViewRecManager.estimate.wbsItems.find((wi) => wi.id === wbsItemId);
            }

            if (wbsItem) {
              if (estimateItem.isCombinedTotalItem) {
                const fieldName = EstimateItem.composeWbsItemFieldName(wbsItem);
                estimateViewRecManager.fieldWasChanged(estimateItem, fieldName, wbsItem, ChangeMethod.SelectFromList);
              } else {
                let trackableChangeUpdate = estimateItem.assignWbsItemByWbsTypeCode(wbsType.code, wbsItem);
                trackableChangeUpdate.changeMethod = ChangeMethod.SelectFromList;
                estimateViewRecManager.fieldWasChangedTrackableChange(estimateItem, trackableChangeUpdate, undefined);
              }
            }

            // in case there are items visible whose isActive state has changed
            estimate.updateAlternateActivation(undefined);

            this.viewState.invalidateGrid();

            modalAdapter.hide();
            this.viewState.setFocusOnGrid();
          };

          modalAdapter.cancelClicked = (value) => {
            modalAdapter.hide();
            this.viewState.setFocusOnGrid();
          };

          modalAdapter.init({
            wbsHierarchyId: wbsType.wbsHierarchy.id,
            initialWbsItemId: wbsCell.wbsItem.id,
            isUnassignedWbsItem: wbsCell.wbsItem.isUnassignedWbsItem,
          });
          modalAdapter.show();
          return true;
        }
      }
    }

    return false;
  }
}
