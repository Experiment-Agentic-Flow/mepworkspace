import {
  ViewState,
  ModalAdapter,
  CommandState,
  ViewInfoKeys,
  SnackbarService,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
  ConfirmModalData,
  ViewTableRowsChangedReason,
} from '@hcworkspace/ecui/ui-common';
import { UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { ViewRow } from '@hcworkspace/ecui/ui-common';
import { EstimateItem, EstimateItemGroupRow, EstimateItemParentFooter } from '../../../../data/estimate-item';
import { TranslocoService } from '@jsverse/transloco';
import { LinkedMeasurementsService } from './linked-measurements.service';
import { inject, Injector, runInInjectionContext } from '@angular/core';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { EstimateDataAccess } from '../../../../services/estimate-data-access';
import { ChangeMethod, ChangeType } from '@hcworkspace/ecui/utils-common-model';
import { EstimateItemPassModifier } from '../../estimate-item-pass-modifier';
import { EstimateCommandSpinnerController } from '../../estimate-command-spinner-controller';
import { UpdateEstimateItemsFromLinkedMeasurementsCommandArguments } from './update-estimateitems-from-linked-measurements-command-arguments';
import {
  PassesChange,
  TakeoffCalculatorMessageKey,
  TakeoffCalculatorService,
} from '@hcworkspace/ecui/shared/takeoff-calculator/feature';

const UPDATE_LINKED_MEASUREMENTS_MAX_ITEMS = 500;
const SNACKBAR_CALLER = 'UpdateEstimateItemsFromLinkedMeasurementsCommand';

export class UpdateEstimateItemsFromLinkedMeasurementsCommand {
  constructor(
    private readonly viewState: ViewState,
    private readonly undoRedoStack: UndoRedoStack,
    private readonly translation: TranslocoService,
    private readonly snackbarService: SnackbarService,
    private readonly takeoffCalculatorService: TakeoffCalculatorService,
    private readonly estimateDataAccess: EstimateDataAccess,
    private readonly uiContext: { components: { component: any; data: any }[] },
    private readonly estimateItemPassModifier: EstimateItemPassModifier,
    private readonly confirmLongOperationModal: ModalAdapter,
    private readonly injector: Injector
  ) {}

  public queryCommand(state: CommandState, arg?: any): boolean {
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
    if (
      viewInfo.key === ViewInfoKeys.TotalsPage ||
      viewInfo.key === ViewInfoKeys.TotalsPageLedger ||
      viewInfo.key === ViewInfoKeys.WbsItems
    ) {
      state.isHidden = canUpdate;
      canUpdate = false;
    }

    return canUpdate;
  }

  public executeCommand(arg?: UpdateEstimateItemsFromLinkedMeasurementsCommandArguments): boolean {
    if (!arg || !arg.spinnerController) {
      throw new Error('The command requires a spinnerController argument.');
    }

    if (!this.queryCommand(undefined, arg)) {
      return false;
    }

    const selectedRows = this.viewState.getSelectedRows();

    const { items: allSelectedItems, hasGroupedRowsWithChildren } =
      UpdateEstimateItemsFromLinkedMeasurementsCommand.getAllIndividualEstimateItems(selectedRows);
    const itemsWithMeasurements = this.filterOutItemsWithoutMeasurements(allSelectedItems);
    if (itemsWithMeasurements.size === 0) {
      this.snackbarService.show(
        SNACKBAR_CALLER,
        SnackbarEntryMessageType.Primary,
        this.translation.translate('updateFromLinkedMeasurements.noItemsWithLinkedMeasurements'),
        SnackbarEntryActionType.None
      );
      return false;
    }

    if (itemsWithMeasurements.size > UPDATE_LINKED_MEASUREMENTS_MAX_ITEMS) {
      this.showConfirmLongRunningOperation(itemsWithMeasurements, hasGroupedRowsWithChildren, arg.spinnerController);
      return true;
    } else {
      this.processUpdateOperation(itemsWithMeasurements, hasGroupedRowsWithChildren, arg.spinnerController);
    }

    return true;
  }

  private showConfirmLongRunningOperation(
    selectedItems: Map<string, EstimateItem>,
    hasGroupedRowsWithChildren: boolean,
    spinnerController: EstimateCommandSpinnerController | undefined
  ): void {
    const data = new ConfirmModalData();
    data.width = '460px';

    data.title = this.translation.translate('updateFromLinkedMeasurements.confirmLongRunningOperationTitle');
    data.paragraphs = [
      this.translation.translate('updateFromLinkedMeasurements.confirmLongRunningOperationMessage', {
        selectedItemsSize: selectedItems.size,
      }),
    ];
    data.cancelText = this.translation.translate('cancelButton');
    data.okText = this.translation.translate('continueButton');
    data.confirmText = '';

    this.confirmLongOperationModal.confirmClicked = (result: any) => {
      this.processUpdateOperation(selectedItems, hasGroupedRowsWithChildren, spinnerController);
      this.confirmLongOperationModal.hide();
    };

    this.confirmLongOperationModal.cancelClicked = () => {
      this.confirmLongOperationModal.hide();
    };

    this.confirmLongOperationModal.init(data);
    this.confirmLongOperationModal.show();
  }

  private processUpdateOperation(
    allItems: Map<string, EstimateItem>,
    hasGroupedRowsWithChildren: boolean,
    spinnerController: EstimateCommandSpinnerController | undefined
  ): void {
    runInInjectionContext(this.injector, () => {
      const selectedEstimateItem = this.viewState.getActiveViewRec() as EstimateItem;
      const selectedEstimateItemId =
        selectedEstimateItem?.typeId === EstimateItem.typeId ? selectedEstimateItem?.id : '';

      let reportSelectedItemPassesUpdated = false;

      spinnerController.showSpinner();

      const linkedMeasurementsService = inject(LinkedMeasurementsService);
      const unitRepository = inject(UnitRepository);

      linkedMeasurementsService.getUpdatedValuesFromOutOfSyncMeasurements(allItems).subscribe({
        next: (result) => {
          try {
            let estimateItemsWithOutOfSyncMeasurementsCount = 0;
            let passesWithOutOfSyncMeasurementsCount = 0;
            let successfullyUpdatedPasesCount = 0;
            try {
              this.estimateDataAccess.batchUpdateBegin();
              this.undoRedoStack.startBlock(this.uiContext, ChangeType.Update, ChangeMethod.ReplacePass);
              for (const currentItem of result.itemsWithOutOfSyncMeasurements) {
                estimateItemsWithOutOfSyncMeasurementsCount++;
                for (const currentPass of currentItem.passes.values()) {
                  passesWithOutOfSyncMeasurementsCount++;
                  if (currentPass.failureReason) {
                    continue;
                  }

                  try {
                    const { failureReason } = this.estimateItemPassModifier.replaceItemTakeoffQty(
                      currentItem.estimateItem,
                      currentPass.updatedPassResult.value,
                      currentPass.updatedPassResult.unit,
                      currentPass.updatedPassValues,
                      currentPass.originalPass.remark,
                      currentPass.originalPass.passNumber,
                      unitRepository,
                      this.viewState,
                      this.uiContext
                    );
                    if (!failureReason) {
                      successfullyUpdatedPasesCount++;
                      if (currentItem.estimateItem.id === selectedEstimateItemId) {
                        reportSelectedItemPassesUpdated = true;
                      }
                    }
                  } catch (e) {
                    console.error(
                      `Failed to replace pass ${currentPass.originalPass.passNumber} for item ${currentItem.estimateItem.id}:`,
                      e
                    );
                  }
                }
              }
            } finally {
              this.undoRedoStack.endBlock();
              this.estimateDataAccess.batchUpdateEnd((count: number, typeId?: string) => {
                const message = this.translation.translate('updateFromLinkedMeasurements.operationSuccessful', {
                  successfullyUpdatedPasesCount,
                  passesWithOutOfSyncMeasurementsCount,
                  estimateItemsWithOutOfSyncMeasurementsCount,
                });
                this.snackbarService.show(
                  SNACKBAR_CALLER,
                  SnackbarEntryMessageType.Success,
                  message,
                  SnackbarEntryActionType.None
                );
              });
            }
            if (successfullyUpdatedPasesCount > 0 && hasGroupedRowsWithChildren) {
              // This covers updates to combined like items rows
              this.viewState.refreshGrid(ViewTableRowsChangedReason.combinedLikeItems, null);
            }
          } finally {
            spinnerController.hideSpinner();
          }

          if (reportSelectedItemPassesUpdated) {
            this.takeoffCalculatorService.store(
              TakeoffCalculatorMessageKey.PassesChanged,
              new PassesChange(selectedEstimateItem.id, selectedEstimateItem.passesByNumber)
            );
          }
        },
        error: (err) => {
          this.snackbarService.show(
            SNACKBAR_CALLER,
            SnackbarEntryMessageType.Error,
            this.translation.translate('updateFromLinkedMeasurements.exceptionEncounteredWhileRetrievingMeasurements') +
              ` ${err.message || err.toString()}`,
            SnackbarEntryActionType.None
          );

          spinnerController.hideSpinner();
        },
      });
    });
  }

  private static getAllIndividualEstimateItems(selectedRows: ViewRow[]): {
    items: Map<string, EstimateItem>;
    hasGroupedRowsWithChildren: boolean;
  } {
    let selectedEstimateItems: EstimateItem[] = [];
    let hasGroupedRowsWithChildren = false;
    for (let ix = 0; ix < selectedRows.length; ix++) {
      const currentDataItem = selectedRows[ix].dataItem;
      const selectedGroupRow = currentDataItem instanceof EstimateItemGroupRow;
      if (selectedGroupRow) {
        for (const child of currentDataItem.childItems) {
          if (child instanceof EstimateItem) {
            selectedEstimateItems.push(child);
            hasGroupedRowsWithChildren = true;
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
    return { items: allItems, hasGroupedRowsWithChildren };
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
