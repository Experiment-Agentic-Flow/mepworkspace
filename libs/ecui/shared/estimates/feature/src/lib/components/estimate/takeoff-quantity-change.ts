import { EstimateItem } from '../../data/estimate-item';
import { FormulaResult, VariableValue } from '@hcworkspace/ecui/shared/formulas/model';
import { PassValue } from '../../data/pass';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { TwineException, UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { ChangeType, ChangeMethod, ValueAndUnit } from '@hcworkspace/ecui/utils-common-model';
import {
  ViewState,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  SnackbarService,
  ViewTableRowsChangedReason,
} from '@hcworkspace/ecui/ui-common';
import { TranslocoService } from '@jsverse/transloco';
import {
  AnnotationsChange,
  TakeoffCalculatorResult,
  TakeoffCalculatorService,
  TakeoffCalculatorMessageKey,
  PassesChange,
  GraphicalTakeoffUtils,
} from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { EstimateDataAccess } from '../../services/estimate-data-access';
import { UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';
import { CONVERSION_ERROR, EstimateItemPassModifier } from './estimate-item-pass-modifier';
import { EstimateCommandSpinnerController } from './estimate-command-spinner-controller';
import { LinkedMeasurementsService } from './services/update-from-linked-measurements/linked-measurements.service';
import { Measurement } from '@hcworkspace/shared/estimating/measurements/model';

const SNACKBAR_CALLER = 'UpdateEstimateItemsFromLinkedMeasurementsCommand';

interface LinkUnlinkStateService {
  linkAnnotationGroup: (groupId: string, takeoffId: string) => void;
  unlinkTakeoffs: (unlinkTakeoffIds: UnlinkTakeoffId[]) => void;
}

export class TakeoffQuantityChange {
  // set this whenever user changes the focus row
  public takeoffCalculatorEstimateItem: EstimateItem;
  public readonly estimateItemPassModifier: EstimateItemPassModifier = new EstimateItemPassModifier();

  constructor(
    public viewState: ViewState,
    public translation: TranslocoService,
    public linkUnlinkStateService: LinkUnlinkStateService,
    public linkedMeasurementsService: LinkedMeasurementsService,
    public takeoffCalculatorService: TakeoffCalculatorService,
    public unitRepository: UnitRepository,
    public snackbarService: SnackbarService,
    public estimateDataAccess: EstimateDataAccess,
    public undoRedoStack: UndoRedoStack,
    public uiContext: { components: { component: any; data: any }[] }
  ) {}

  showSnackbar(
    message: string,
    messageType = SnackbarEntryMessageType.Success,
    actionType = SnackbarEntryActionType.None
  ) {
    this.snackbarService.show('twineworkspace-estimates', messageType, message, actionType);
  }

  public applyAnnotationsChangesToService(changes: AnnotationsChange[]) {
    GraphicalTakeoffUtils.annotationsChanged(this.linkUnlinkStateService, changes);
  }

  // tell the takeoff calcultor service about these changes
  public annotationsChanged(takeoffId: string, annotationsBefore: string[], annotationsAfter: string[]) {
    if (annotationsBefore.length !== 0 || annotationsAfter.length !== 0) {
      const changes = [new AnnotationsChange(takeoffId, annotationsBefore, annotationsAfter)];

      // send to graphical takeoff window so it can update
      this.takeoffCalculatorService.store(TakeoffCalculatorMessageKey.AnnotationsChanged, changes);

      this.applyAnnotationsChangesToService(changes);
    }
  }

  public replaceItemTakeoffQty(
    estimateItem: EstimateItem,
    resultValue: number,
    resultUnit: string,
    variableValues: VariableValue[],
    passRemark: string,
    passNumberReplaced: number
  ) {
    const passValues: PassValue[] = [];
    if (variableValues) {
      variableValues.forEach((value) => {
        const passValue = new PassValue(
          value.name,
          value.unit,
          value.value,
          value.valueName,
          value.drawingId,
          value.annotationId
        );
        passValues.push(passValue);
      });
    }

    const { failureReason, annotationsBefore, annotationsAfter } = this.estimateItemPassModifier.replaceItemTakeoffQty(
      estimateItem,
      resultValue,
      resultUnit,
      passValues,
      passRemark,
      passNumberReplaced,
      this.unitRepository,
      this.viewState,
      this.uiContext
    );

    if (!failureReason) {
      this.annotationsChanged(estimateItem.takeoffId, annotationsBefore, annotationsAfter);
    } else if (failureReason === CONVERSION_ERROR) {
      this.showSnackbar(this.translation.translate('passes.conversionErrorSnackbar'), SnackbarEntryMessageType.Error);
    }
  }

  public removeItemTakeoffQty(estimateItem: EstimateItem, passNumberToRemove: number) {
    const { failureReason, annotationsBefore, annotationsAfter } = this.estimateItemPassModifier.removeItemTakeoffQty(
      estimateItem,
      passNumberToRemove,
      this.unitRepository,
      this.viewState,
      this.uiContext
    );

    if (!failureReason) {
      this.annotationsChanged(estimateItem.takeoffId, annotationsBefore, annotationsAfter);
    } else if (failureReason === CONVERSION_ERROR) {
      this.showSnackbar(this.translation.translate('passes.conversionErrorSnackbar'), SnackbarEntryMessageType.Error);
    }
  }

  onRemovePass(results: TakeoffCalculatorResult) {
    const changeMethod = ChangeMethod.RemovePass;
    const estimateItem = this.takeoffCalculatorEstimateItem;
    if (!estimateItem) {
      return;
    }

    if (!results) {
      return;
    }

    try {
      this.estimateDataAccess.batchUpdateBegin();
      this.undoRedoStack.startBlock(this.uiContext, ChangeType.Update, changeMethod);

      this.updateItemTakeoffQty(
        estimateItem,
        0,
        '',
        results.values,
        results.passRemark,
        '',
        results.passNumber,
        changeMethod
      );

      if (estimateItem.isAssemblyHeader) {
        for (let index = 0; index < estimateItem.childItems.length; ++index) {
          this.updateItemTakeoffQty(
            estimateItem.childItems[index],
            0,
            '',
            results.values,
            results.passRemark,
            '',
            results.passNumber,
            changeMethod
          );
        }
      }
    } catch (error) {
      TwineException.logException(error);
    } finally {
      this.undoRedoStack.endBlock();
      this.estimateDataAccess.batchUpdateEnd(() => {});

      this.takeoffCalculatorService.store(
        TakeoffCalculatorMessageKey.PassesChanged,
        new PassesChange(estimateItem.id, estimateItem.passesByNumber)
      );
    }
  }

  onReplacePass(results: TakeoffCalculatorResult) {
    this.applyTakeoffCalculatorResult(results, ChangeMethod.ReplacePass);
  }

  onAddToQuantity(results: TakeoffCalculatorResult) {
    this.applyTakeoffCalculatorResult(results, ChangeMethod.AddQuantity);
  }

  onSubtractFromQuantity(results: TakeoffCalculatorResult) {
    this.applyTakeoffCalculatorResult(results, ChangeMethod.SubtractQuantity);
  }

  onUpdateQuantity(results: TakeoffCalculatorResult) {
    this.applyTakeoffCalculatorResult(results, ChangeMethod.UpdateQuantity);
  }

  applyTakeoffCalculatorResult(takeoffCalculatorResult: TakeoffCalculatorResult, changeMethod: ChangeMethod) {
    const estimateItem = this.takeoffCalculatorEstimateItem;
    if (!estimateItem) {
      return;
    }

    if (
      !takeoffCalculatorResult ||
      !takeoffCalculatorResult.formulaResults ||
      takeoffCalculatorResult.formulaResults.length < 1
    ) {
      return;
    }

    const formulaResult: FormulaResult = takeoffCalculatorResult.formulaResults[0];
    const doUndo = changeMethod != ChangeMethod.AnnotationUpdate;

    try {
      this.estimateDataAccess.batchUpdateBegin();

      if (doUndo) {
        this.undoRedoStack.startBlock(this.uiContext, ChangeType.Update, changeMethod);
      }

      let value = formulaResult.value;
      let unit = formulaResult.unit;
      let formulaId =
        estimateItem.isAssemblyHeader || estimateItem.isAssemblyMember ? '' : takeoffCalculatorResult.formulaId;

      this.updateItemTakeoffQty(
        estimateItem,
        value,
        unit,
        takeoffCalculatorResult.values,
        takeoffCalculatorResult.passRemark,
        formulaId,
        takeoffCalculatorResult.passNumber,
        changeMethod
      );

      if (estimateItem.isAssemblyHeader) {
        const memberResults = takeoffCalculatorResult.formulaResults.slice(1);
        const numberOfResults = Math.min(estimateItem.childItems.length, memberResults.length);
        for (let index = 0; index < numberOfResults; ++index) {
          value = memberResults[index].value;
          unit = memberResults[index].unit;
          this.updateItemTakeoffQty(
            estimateItem.childItems[index],
            value,
            unit,
            takeoffCalculatorResult.values,
            takeoffCalculatorResult.passRemark,
            '',
            takeoffCalculatorResult.passNumber,
            changeMethod
          );
        }
      }
    } catch (error) {
      TwineException.logException(error);
    } finally {
      if (doUndo) {
        this.undoRedoStack.endBlock();
      }

      this.estimateDataAccess.batchUpdateEnd(() => {});

      this.takeoffCalculatorService.store(
        TakeoffCalculatorMessageKey.PassesChanged,
        new PassesChange(estimateItem.id, estimateItem.passesByNumber)
      );
    }
  }

  updateItemTakeoffQty(
    estimateItem: EstimateItem,
    resultValue: number,
    resultUnit: string,
    variableValues: VariableValue[],
    passRemark: string,
    formulaId: string,
    passNumberReplaced: number,
    changeMethod: ChangeMethod
  ) {
    if (changeMethod === ChangeMethod.ReplacePass) {
      this.replaceItemTakeoffQty(estimateItem, resultValue, resultUnit, variableValues, passRemark, passNumberReplaced);
    } else if (changeMethod === ChangeMethod.RemovePass) {
      this.removeItemTakeoffQty(estimateItem, passNumberReplaced);
    } else if (
      changeMethod === ChangeMethod.AddQuantity ||
      changeMethod === ChangeMethod.SubtractQuantity ||
      changeMethod === ChangeMethod.UpdateQuantity
    ) {
      const passValues: PassValue[] = [];
      if (variableValues) {
        variableValues.forEach((value) => {
          const passValue = new PassValue(
            value.name,
            value.unit,
            value.value,
            value.valueName,
            value.drawingId,
            value.annotationId
          );
          passValues.push(passValue);
        });
      }

      const { failureReason, annotationsBefore, annotationsAfter } = this.estimateItemPassModifier.updateItemTakeoffQty(
        estimateItem,
        resultValue,
        resultUnit,
        passValues,
        passRemark,
        formulaId,
        changeMethod,
        this.unitRepository,
        this.viewState,
        this.uiContext
      );

      if (!failureReason) {
        this.annotationsChanged(estimateItem.takeoffId, annotationsBefore, annotationsAfter);
      } else if (failureReason === CONVERSION_ERROR) {
        this.showSnackbar(this.translation.translate('passes.conversionErrorSnackbar'), SnackbarEntryMessageType.Error);
      }
    }
  }

  processTakeoffCalculatorServiceChanges(key: string, value: any) {
    if (value) {
      if (
        key === TakeoffCalculatorMessageKey.Add ||
        key === TakeoffCalculatorMessageKey.Subtract ||
        key === TakeoffCalculatorMessageKey.Update ||
        key === TakeoffCalculatorMessageKey.ReplacePass ||
        key === TakeoffCalculatorMessageKey.RemovePass
      ) {
        let result: TakeoffCalculatorResult;
        if (typeof value === 'string') {
          result = JSON.parse(value) as TakeoffCalculatorResult;
        } else {
          result = value;
        }

        if (key === TakeoffCalculatorMessageKey.Add) {
          this.onAddToQuantity(result);
        } else if (key === TakeoffCalculatorMessageKey.Subtract) {
          this.onSubtractFromQuantity(result);
        } else if (key === TakeoffCalculatorMessageKey.Update) {
          this.onUpdateQuantity(result);
        } else if (key === TakeoffCalculatorMessageKey.ReplacePass) {
          this.onReplacePass(result);
        } else if (key === TakeoffCalculatorMessageKey.RemovePass) {
          this.onRemovePass(result);
        }
      }
    }
  }

  updateEstimateItemsFromAnnotationChange(
    estimateItems: EstimateItem[],
    annotationId: string,
    countValueAndUnit: ValueAndUnit,
    lengthValueAndUnit: ValueAndUnit,
    areaValueAndUnit: ValueAndUnit,
    rebuildGridOnUpdate: boolean,
    spinnerController: EstimateCommandSpinnerController
  ) {
    const selectedEstimateItem = this.viewState.getActiveViewRec() as EstimateItem;
    const selectedEstimateItemId = selectedEstimateItem?.typeId === EstimateItem.typeId ? selectedEstimateItem?.id : '';

    const estimateItemsMapById = new Map<string, EstimateItem>();
    estimateItems.forEach((estimateItem) => {
      estimateItemsMapById.set(estimateItem.id, estimateItem);
    });

    // create a Measurement from the information we have so we can pass it though to the linkedMeasurementsService
    const measurement = {} as Measurement;
    measurement.id = annotationId;
    measurement.isLinked = true;
    measurement.count = countValueAndUnit.value;
    measurement.length = lengthValueAndUnit.value;
    measurement.area = areaValueAndUnit.value;

    let reportSelectedItemPassesUpdated = false;

    spinnerController.showSpinner();

    this.linkedMeasurementsService
      .getUpdatedValuesFromOneChangedMeasurement(estimateItemsMapById, measurement)
      .subscribe({
        next: (result) => {
          try {
            let estimateItemsWithOutOfSyncMeasurementsCount = 0;
            let passesWithOutOfSyncMeasurementsCount = 0;
            let successfullyUpdatedPassesCount = 0;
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
                      this.unitRepository,
                      this.viewState,
                      this.uiContext
                    );

                    if (!failureReason) {
                      successfullyUpdatedPassesCount++;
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
                console.log(`Successful operation to replace pass values on ${count} items`);
              });
            }

            if (successfullyUpdatedPassesCount > 0 && rebuildGridOnUpdate) {
              // This covers updates to combined like items rows
              this.viewState.refreshGrid(ViewTableRowsChangedReason.combinedLikeItems);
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
            this.translation.translate(
              'updateFromLinkedMeasurements.exceptionEncounteredWhileUpdatingFromLinkedMeasurement'
            ) + ` ${err.message || err.toString()}`,
            SnackbarEntryActionType.None
          );

          spinnerController.hideSpinner();
        },
      });
  }
}
