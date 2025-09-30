import {
  ViewState,
  ModalAdapter,
  CommandState,
  ViewInfoKeys,
  SnackbarService,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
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
import { EstimateViewRecManager } from '../../../../data/EstimateViewRecManager';
import { TranslocoService } from '@jsverse/transloco';
import { ModalAdapterIds } from '../../modal-adapter-ids';
import { LinkedMeasurementsService } from './linked-measurements.service';
import { inject, Injector, runInInjectionContext } from '@angular/core';
import { TakeoffQuantityChange } from '../../takeoff-quantity-change';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { EstimateDataAccess } from '../../../../services/EstimateDataAccess';
import { ChangeMethod, ChangeType } from '@hcworkspace/ecui/utils-common-model';
import { VariableValue } from '@hcworkspace/ecui/shared/formulas/model';
import { PassValue } from '../../../../data/pass';

export class UpdateEstimateItemsFromLinkedAnnotationsCommand {
  private readonly errorMessageModalAdapter: ModalAdapter;

  constructor (
    private viewState: ViewState,
    private undoRedoStack: UndoRedoStack,
    private translation: TranslocoService,
    private snackbarService: SnackbarService,   
    private estimateDataAccess: EstimateDataAccess,
    private uiContext: { components: { component: any; data: any }[]},
    private modalAdapters: ModalAdapter[],
    private injector: Injector
  ) {
      //this.modifyCellsModalAdapter = modalAdapters.firstOrDefault((ma) => ma.id === ModalAdapterIds.ModifyCells); TODOSS
      this.errorMessageModalAdapter = modalAdapters.find((ma) => ma.id === ModalAdapterIds.SimpleModal);
  }

  public queryCommand(state: CommandState, arg?: any): boolean {
      // TODOSS implementation
      let canUpdate = false;
      const selection = this.viewState.getSelection();
      if (selection.isRowSelection) {
        const rows = this.viewState.getSelectedRows().filter((row) => ViewRow.isDataItemRow(row));
        if (selection.isSingleRowSelection) {
          canUpdate =
            rows.filter(
              (row) =>
                !(row.dataItem instanceof EstimateItemParentFooter) && !(row.dataItem instanceof EstimateItemGroupRow)
            ).length > 0;
        } else {
          let selectedGroupRow = rows.filter((row) => row.dataItem instanceof EstimateItemGroupRow).length > 0;

          if (selectedGroupRow) {
            canUpdate = false;
          } else {
            canUpdate = true;
          }
        }
      }

      if (state) 
        state.isDisabled = !canUpdate;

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

    const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
    let selectedEstimateItems: EstimateItem[] = [];

    const selectedRows = this.viewState.getSelectedRows();

    //libs/ecui/shared/takeoff-calculator/feature/src/lib/components/takeoff-calculator/takeoff-calculator-state.ts calculateQuantity
    
    // TODOSS - handle grouped rows, combined rows
    for (let ix = 0; ix < selectedRows.length; ix++) {
      let rowData = selectedRows[ix].dataItem as EstimateItem;
      if (rowData) {
        selectedEstimateItems.push(rowData);
      }
    }

    const allItems = UpdateEstimateItemsFromLinkedAnnotationsCommand.getAllIndividualEstimateItems(selectedEstimateItems);

    runInInjectionContext(this.injector, () => {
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

                    const {failureReason} = TakeoffQuantityChange.replaceItemTakeoffQtyStaticBetter( // TODOSS - failureReason
                      currentItem.estimateItem,
                      currentPass.updatedPassResult?.value ?? 0, // TODOSS - do we need the extra '?'
                      currentPass.updatedPassResult?.unit ?? '',
                      currentPass.updatedPassValues,
                      currentPass.originalPass.remark,
                      currentPass.originalPass.passNumber,
                      unitRepository,
                      this.viewState,
                      this.uiContext,
                      null, 
                      null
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
                  'UpdateEstimateItemsFromLinkedAnnotationsCommand', // TODOSS - use a constant
                  SnackbarEntryMessageType.Success,
                  message, //this.translation.translate(`updateFromLinkedAnnotationsCompleted ${ count }`), // TODOSS - translation
                  SnackbarEntryActionType.None
                );
              });
            }
          },
          error: (err) => {
            this.snackbarService.show(
              'UpdateEstimateItemsFromLinkedAnnotationsCommand', // TODOSS - use a constant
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

    return true;
  }

  private static getAllIndividualEstimateItems(selectedEstimateItems: EstimateItem[]) : Map<string, EstimateItem> {
    const allItems: Map<string, EstimateItem> = new Map();

    // Gather all the items from child items recursively - mainly intended for assemblies
    // TODOSS - check how this works for combined like items, combined totals item etc. 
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
}