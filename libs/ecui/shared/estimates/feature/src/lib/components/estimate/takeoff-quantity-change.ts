import { EstimateItem } from '../../data/EstimateItem';
import { FormulaResult, VariableValue, FormulaTools} from '@hcworkspace/ecui/shared/formulas/model';
import { PassTable, PassValue } from '../../data/pass';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import {
  TwineException,
  UndoRedoStack,
} from '@hcworkspace/ecui/utils-common';
import {
  ChangeType,
  ChangeMethod,
} from '@hcworkspace/ecui/utils-common-model';
import {
  ViewState,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  SnackbarService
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
import { EstimateDataAccess } from '../../services/EstimateDataAccess';
import { UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';
import { CONVERSION_ERROR, EstimateItemPassModifier } from './estimate-item-pass-modifier';

export interface LinkUnlinkStateService {
  linkAnnotationGroup: (groupId: string, takeoffId: string) => void; 
  unlinkTakeoffs: (unlinkTakeoffIds: UnlinkTakeoffId[]) => void;  
}

export class TakeoffQuantityChange {
  // set this whenever user changes the focus row
  public takeoffCalculatorEstimateItem: EstimateItem;
  private readonly estimateItemPassModifier: EstimateItemPassModifier = new EstimateItemPassModifier();
  
  constructor(
    public viewState: ViewState,
    public translation: TranslocoService,
    public linkUnlinkStateService: LinkUnlinkStateService,
    public takeoffCalculatorService: TakeoffCalculatorService,
    public unitRepository: UnitRepository,
    public snackbarService: SnackbarService,   
    public estimateDataAccess: EstimateDataAccess,
    public undoRedoStack: UndoRedoStack,
    public uiContext: { components: { component: any; data: any }[]}) {
  }

  showSnackbar(message: string, messageType = SnackbarEntryMessageType.Success, actionType = SnackbarEntryActionType.None) {
    TakeoffQuantityChange.showSnackbarStatic(this.snackbarService, message, messageType, actionType);
  }

  private static showSnackbarStatic(snackbarService: SnackbarService, message: string, messageType = SnackbarEntryMessageType.Success, actionType = SnackbarEntryActionType.None) {
    snackbarService.show("twineworkspace-estimates", messageType, message, actionType);
  }

  public applyAnnotationsChangesToService(changes: AnnotationsChange[]) {
    TakeoffQuantityChange.staticApplyAnnotationsChangesToServiceStatic(this.linkUnlinkStateService, changes);
  }  

  private static staticApplyAnnotationsChangesToServiceStatic(linkUnlinkStateService: LinkUnlinkStateService, changes: AnnotationsChange[]) {
    GraphicalTakeoffUtils.annotationsChanged(linkUnlinkStateService, changes);
  } 

  // tell the takeoff calcultor service about these changes
  public annotationsChanged(takeoffId: string, annotationsBefore: string[], annotationsAfter: string[]) {
    TakeoffQuantityChange.annotationsChangedStatic(this.linkUnlinkStateService, this.takeoffCalculatorService, takeoffId, annotationsBefore, annotationsAfter);
  }

  // tell the takeoff calcultor service about these changes
  private static annotationsChangedStatic(
    linkUnlinkStateService: LinkUnlinkStateService, 
    takeoffCalculatorService: TakeoffCalculatorService, 
    takeoffId: string, annotationsBefore: string[], annotationsAfter: string[]
  ) {
    if (annotationsBefore.length !== 0 || annotationsAfter.length !== 0) {
      const changes = [new AnnotationsChange(takeoffId, annotationsBefore, annotationsAfter)];
    
      // send to graphical takeoff window so it can update
      takeoffCalculatorService.store(TakeoffCalculatorMessageKey.AnnotationsChanged, changes);

      TakeoffQuantityChange.staticApplyAnnotationsChangesToServiceStatic(linkUnlinkStateService, changes);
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
        const passValue = new PassValue(value.name, value.unit, value.value, value.valueName, value.drawingId, value.annotationId);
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
      this.uiContext,
    );

    if (!failureReason) {
      TakeoffQuantityChange.annotationsChangedStatic(this.linkUnlinkStateService, this.takeoffCalculatorService, estimateItem.takeoffId, annotationsBefore, annotationsAfter);
    } else if (failureReason === CONVERSION_ERROR) {
      TakeoffQuantityChange.showSnackbarStatic(this.snackbarService, this.translation.translate("passes.conversionErrorSnackbar"), SnackbarEntryMessageType.Error);
    }
  }

  public removeItemTakeoffQty(
    estimateItem: EstimateItem,
    passNumberToRemove: number
  ) {
    const { failureReason, annotationsBefore, annotationsAfter } = this.estimateItemPassModifier.removeItemTakeoffQty(
      estimateItem,
      passNumberToRemove,
      this.unitRepository,
      this.viewState,
      this.uiContext,
    );

    if (!failureReason) {
      TakeoffQuantityChange.annotationsChangedStatic(this.linkUnlinkStateService, this.takeoffCalculatorService, estimateItem.takeoffId, annotationsBefore, annotationsAfter);
    } else if (failureReason === CONVERSION_ERROR) {
      TakeoffQuantityChange.showSnackbarStatic(this.snackbarService, this.translation.translate("passes.conversionErrorSnackbar"), SnackbarEntryMessageType.Error);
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
      this.undoRedoStack.startBlock(
        this.uiContext,
        ChangeType.Update,
        changeMethod
      );

      this.updateItemTakeoffQty(estimateItem, 0, "", results.values, results.passRemark, "", results.passNumber, changeMethod);

      if (estimateItem.isAssemblyHeader) {
        for (let index = 0; index < estimateItem.childItems.length; ++index) {
          this.updateItemTakeoffQty(estimateItem.childItems[index], 0, "", results.values, results.passRemark, "", results.passNumber, changeMethod);
        }
      }
    } catch (error) {
      TwineException.logException(error);
    } finally {
      this.undoRedoStack.endBlock();
      this.estimateDataAccess.batchUpdateEnd(() => {});
      
      this.takeoffCalculatorService.store(TakeoffCalculatorMessageKey.PassesChanged, new PassesChange(estimateItem.id, estimateItem.passesByNumber));              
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

  applyTakeoffCalculatorResult(results: TakeoffCalculatorResult, changeMethod: ChangeMethod) {
    const estimateItem = this.takeoffCalculatorEstimateItem;
    if (!estimateItem) {
      return;
    }

    if (!results || !results.results || results.results.length < 1) {
      return;
    }
    const result: FormulaResult = results.results[0];

    try {
      this.estimateDataAccess.batchUpdateBegin();
      this.undoRedoStack.startBlock(
        this.uiContext,
        ChangeType.Update,
        changeMethod
      );

      let value = result.value;
      let unit = result.unit;
      let formulaId = estimateItem.isAssemblyHeader ? "" : results.formulaId;
      
      this.updateItemTakeoffQty(estimateItem, value, unit, results.values, results.passRemark, formulaId, results.passNumber, changeMethod);

      if (estimateItem.isAssemblyHeader) {
        const memberResults = results.results.slice(1);
        const numberOfResults = Math.min(estimateItem.childItems.length, memberResults.length);
        for (let index = 0; index < numberOfResults; ++index) {
          value = memberResults[index].value;
          unit = memberResults[index].unit;
          this.updateItemTakeoffQty(estimateItem.childItems[index], value, unit, results.values, results.passRemark, "", results.passNumber, changeMethod);
        }
      }
    } catch (error) {
      TwineException.logException(error);
    } finally {
      this.undoRedoStack.endBlock();
      this.estimateDataAccess.batchUpdateEnd(() => {});

      this.takeoffCalculatorService.store(TakeoffCalculatorMessageKey.PassesChanged, new PassesChange(estimateItem.id, estimateItem.passesByNumber));
    }
  }

  applyTakeoffCalculatorResults(resultsArray: {estimateItem: EstimateItem, takeoffCalculatorResult: TakeoffCalculatorResult}[], changeMethod: ChangeMethod) {
    try {
      this.estimateDataAccess.batchUpdateBegin();
      this.undoRedoStack.startBlock(
        this.uiContext,
        ChangeType.Update,
        changeMethod
      );

      // TODOSS - apply as many results as possible or stop at first failure?
      for (const {estimateItem, takeoffCalculatorResult} of resultsArray) {
        const formulaResult: FormulaResult = takeoffCalculatorResult.results[0];

        let value = formulaResult.value;
        let unit = formulaResult.unit;
        let formulaId = "";

        this.updateItemTakeoffQty(estimateItem, value, unit, takeoffCalculatorResult.values, takeoffCalculatorResult.passRemark, formulaId, takeoffCalculatorResult.passNumber, changeMethod);
      }
    } catch (error) {
      TwineException.logException(error);
    } finally {
      this.undoRedoStack.endBlock();
      this.estimateDataAccess.batchUpdateEnd(() => {});

      // TODOSS - what to do with this?
      //this.takeoffCalculatorService.store(TakeoffCalculatorMessageKey.PassesChanged, new PassesChange(estimateItem.id, estimateItem.passesByNumber));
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
    } else if (changeMethod === ChangeMethod.AddQuantity || changeMethod === ChangeMethod.SubtractQuantity || changeMethod === ChangeMethod.UpdateQuantity) {
      const passValues: PassValue[] = [];
      if (variableValues) {
        variableValues.forEach((value) => {
          const passValue = new PassValue(value.name, value.unit, value.value, value.valueName, value.drawingId, value.annotationId);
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
        TakeoffQuantityChange.annotationsChangedStatic(this.linkUnlinkStateService, this.takeoffCalculatorService, estimateItem.takeoffId, annotationsBefore, annotationsAfter);
      } else if (failureReason === CONVERSION_ERROR) {
        TakeoffQuantityChange.showSnackbarStatic(this.snackbarService, this.translation.translate("passes.conversionErrorSnackbar"), SnackbarEntryMessageType.Error);
      }
    }
  }

  processTakeoffCalculatorServiceChanges(key: string, value: any) {
    if (value) {
      if (key === TakeoffCalculatorMessageKey.Add || 
          key === TakeoffCalculatorMessageKey.Subtract ||
          key === TakeoffCalculatorMessageKey.Update ||
          key === TakeoffCalculatorMessageKey.ReplacePass || 
          key === TakeoffCalculatorMessageKey.RemovePass) {
        
        let result: TakeoffCalculatorResult;
        if (typeof value === "string")
            result = JSON.parse(value) as TakeoffCalculatorResult;
        else
            result = value;

        if (key === TakeoffCalculatorMessageKey.Add)
            this.onAddToQuantity(result);  
        else if (key === TakeoffCalculatorMessageKey.Subtract)
            this.onSubtractFromQuantity(result);  
        else if (key === TakeoffCalculatorMessageKey.Update)
          this.onUpdateQuantity(result);            
        else if (key === TakeoffCalculatorMessageKey.ReplacePass)
            this.onReplacePass(result);  
        else if (key === TakeoffCalculatorMessageKey.RemovePass)              
            this.onRemovePass(result);  
        } 
    }
  }
}
