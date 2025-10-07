import {
  ViewState,
  ModalAdapter,
  CommandState,
  ViewInfoKeys,
  SnackbarService,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
  ConfirmModalData,
} from '@hcworkspace/ecui/ui-common';
import {
  UndoRedoStack,
} from '@hcworkspace/ecui/utils-common';
import { ViewRow } from '@hcworkspace/ecui/ui-common';
import {
  EstimateItem,
  EstimateItemGroupRow,
  EstimateItemParentFooter,
} from '../../../../data/EstimateItem';
import { TranslocoService } from '@jsverse/transloco';
import { LinkedMeasurementsService } from './linked-measurements.service';
import { inject, Injector, runInInjectionContext } from '@angular/core';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { EstimateDataAccess } from '../../../../services/EstimateDataAccess';
import { ChangeMethod, ChangeType } from '@hcworkspace/ecui/utils-common-model';
import { EstimateItemPassModifier } from '../../estimate-item-pass-modifier';

const UPDATE_LINKED_MEASUREMENTS_MAX_ITEMS = 500;

export class UpdateEstimateItemsFromLinkedMeasurementsCommand {
  constructor (
    private readonly viewState: ViewState,
    private readonly undoRedoStack: UndoRedoStack,
    private readonly translation: TranslocoService,
    private readonly snackbarService: SnackbarService,
    private readonly estimateDataAccess: EstimateDataAccess,
    private readonly uiContext: { components: { component: any; data: any }[]},
    private readonly estimateItemPassModifier: EstimateItemPassModifier,
    private readonly confirmLongOperationModal: ModalAdapter,
    private readonly injector: Injector,
  ) {}

  public queryCommand(state: CommandState, arg?: any): boolean {
    // TODOSS implementation
    let canUpdate = false;
    const selection = this.viewState.getSelection();
    if (selection.isRowSelection) {
      const rows = this.viewState.getSelectedRows().filter((row) => ViewRow.isDataItemRow(row));
      canUpdate = rows.filter((row) => !(row.dataItem instanceof EstimateItemParentFooter)).length > 0;
    }

    if (state) {
      state.isDisabled = !canUpdate;
    }

    const viewInfo = this.viewState.getViewInfo();
    if (viewInfo.key === ViewInfoKeys.TotalsPage || viewInfo.key === ViewInfoKeys.WbsItems) {
      state.isHidden = canUpdate;
      canUpdate = false;
    }

    return canUpdate;
  }

  public executeCommand(arg?: any): boolean {
    if (!this.queryCommand(undefined, arg)) {
      return false;
    }

    const selectedRows = this.viewState.getSelectedRows();
    
    const allSelectedItems = UpdateEstimateItemsFromLinkedMeasurementsCommand.getAllIndividualEstimateItems(selectedRows);
    console.log(`Found ${allSelectedItems.size} individual estimate items from selection.`);

    const itemsWithMeasurements = this.filterOutItemsWithoutMeasurements(allSelectedItems);
    console.log(`Found ${itemsWithMeasurements.size} individual estimate items with measurements.`);
    if (itemsWithMeasurements.size === 0) {
      this.snackbarService.show(
        'UpdateEstimateItemsFromLinkedMeasurementsCommand', // TODOSS - use a constant
        SnackbarEntryMessageType.Primary,
        this.translation.translate('noItemsWithLinkedMeasurementsFound'), // TODOSS - translation
        SnackbarEntryActionType.None
      );
      return false;
    }

    if (itemsWithMeasurements.size > UPDATE_LINKED_MEASUREMENTS_MAX_ITEMS) {
      this.showConfirmLongRunningOperation(itemsWithMeasurements);
      return true;
    } else {
      this.processUpdateOperation(itemsWithMeasurements);
    }

    return true;
  }

  private showConfirmLongRunningOperation(selectedItems: Map<string,EstimateItem>): void {
    const data = new ConfirmModalData();
    data.width = '460px';

    data.title = this.translation.translate('Confirm long running operation'); // TODOSS - new translation
    data.paragraphs = [
      //this.translation.translate("estimates.estimate.saveViewPara", { name: this.viewState.getViewInfo().name }),
      `This operation will update up to ${selectedItems.size} estimate items with linked measurements. This may take a few minutes. Do you want to continue?` // TODOSS - new translation
    ];
    data.cancelText = this.translation.translate('cancelButton');
    data.okText = this.translation.translate('continueButton');
    data.confirmText = '';

    this.confirmLongOperationModal.confirmClicked = (result: any) => {
      this.processUpdateOperation(selectedItems);
      this.confirmLongOperationModal.hide();
    };

    this.confirmLongOperationModal.cancelClicked = () => {
      this.confirmLongOperationModal.hide();
    };

    this.confirmLongOperationModal.init(data);
    this.confirmLongOperationModal.show();
  }

  private processUpdateOperation(allItems: Map<string,EstimateItem>): void {
    runInInjectionContext(this.injector, () => {
      console.log(`[${new Date().toLocaleTimeString()}] Starting update from linked annotations for ${allItems.size} items...`); // TODOSS remove

      const linkedMeasurementsService = inject(LinkedMeasurementsService);
      const unitRepository = inject(UnitRepository);

      try {  
        // TODOSS: Start spinner
        linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements(allItems).subscribe({
          next: (result) => {
            console.log(`[${new Date().toLocaleTimeString()}] Update from linked annotations completed.`, result); // TODOSS remove

            let estimateItemsWithOutOfSyncMeasurementsCount = 0;
            let passesWithOutOfSyncMeasurementsCount = 0;
            let successfullyUpdatedPasesCount = 0;
            try {
              this.estimateDataAccess.batchUpdateBegin();
              this.undoRedoStack.startBlock(
                this.uiContext,
                ChangeType.Update,
                ChangeMethod.ReplacePass
              );
              for (const currentItem of result.itemsWithOutOfSyncMeasurements) {
                estimateItemsWithOutOfSyncMeasurementsCount++;
                for (const currentPass of currentItem.passes.values()) {
                  try {
                    passesWithOutOfSyncMeasurementsCount++;
                    if (currentPass.failureReason) {
                      continue;
                    }

                    const {failureReason} = this.estimateItemPassModifier.replaceItemTakeoffQty( // TODOSS - failureReason
                      currentItem.estimateItem,
                      currentPass.updatedPassResult.value,
                      currentPass.updatedPassResult.unit,
                      currentPass.updatedPassValues,
                      currentPass.originalPass.remark,
                      currentPass.originalPass.passNumber,
                      unitRepository,
                      this.viewState,
                      this.uiContext,
                    );
                    if (!failureReason) {
                      successfullyUpdatedPasesCount++;
                    }
                  } catch (e) {
                    console.error(`Failed to replace pass ${currentPass.originalPass.passNumber} for item ${currentItem.estimateItem.id}:`, e); // TODOSS - remove
                  }
                }
              }
            } finally {
              this.undoRedoStack.endBlock();
              this.estimateDataAccess.batchUpdateEnd((count: number, typeId?: string) => {
                const message = `Successfully updated ${successfullyUpdatedPasesCount} of ${passesWithOutOfSyncMeasurementsCount} passes for ${estimateItemsWithOutOfSyncMeasurementsCount} items with out-of-sync measurements. Count ${count}`; // TODOSS - translation
                console.log(message); // TODOSS - remove
                this.snackbarService.show(
                  'UpdateEstimateItemsFromLinkedMeasurementsCommand', // TODOSS - use a constant
                  SnackbarEntryMessageType.Success,
                  message, //this.translation.translate(`updateFromLinkedAnnotationsCompleted ${ count }`), // TODOSS - translation
                  SnackbarEntryActionType.None
                );
              });
            }
          },
          error: (err) => {
            this.snackbarService.show(
              'UpdateEstimateItemsFromLinkedMeasurementsCommand', // TODOSS - use a constant
              SnackbarEntryMessageType.Warning,
              this.translation.translate('getUpdatedValuesFromOutOfSyncAnnotations', { error: err.message || err.toString() }), // TODOSS - translation
              SnackbarEntryActionType.None
            );
          }
        });
      } finally {
        // TODOSS: Stop spinner
      }
    });
  }

  private static getAllIndividualEstimateItems(selectedRows:  ViewRow[]) : Map<string, EstimateItem> {
    let selectedEstimateItems: EstimateItem[] = [];
    for (let ix = 0; ix < selectedRows.length; ix++) {
      const currentDataItem = selectedRows[ix].dataItem;
      const selectedGroupRow = currentDataItem instanceof EstimateItemGroupRow;
      if (selectedGroupRow) {
        for (const child of currentDataItem.childItems) {
          if (child instanceof EstimateItem) {
            selectedEstimateItems.push(child);
          }
        }
      } else {
        const isEstimateItem = currentDataItem instanceof EstimateItem;
        if (isEstimateItem) {
          selectedEstimateItems.push(currentDataItem as EstimateItem);
        }
      }      
    }

    const allItems: Map<string, EstimateItem> = new Map();
    const collectItemsRecursively = (item: EstimateItem): void => {
      allItems.set(item.id, item);
      if (item.childItems && item.childItems.length > 0) {
        for (const childItem of item.childItems) {
          collectItemsRecursively(childItem);
        }
      }
    };
    for (const item of selectedEstimateItems) {
      collectItemsRecursively(item);
    }
    return allItems;
  }

  private filterOutItemsWithoutMeasurements(estimateItems: Map<string, EstimateItem>): Map<string, EstimateItem> {
    const filteredItems = new Map<string, EstimateItem>();
    let hasLinkedMeasurements = false;
    for (const [itemId, item] of estimateItems) {
      for (const [passNumber, pass] of Object.entries(item.passesByNumber)) {
        for (const passValue of pass.values) {
          if (passValue.annotationId) {
            hasLinkedMeasurements = true;
            break;
          }
        }
        if (hasLinkedMeasurements) {
          break;
        }
      }
      if (hasLinkedMeasurements) {
        filteredItems.set(itemId, item);
      }
    }

    return filteredItems;
  }
}