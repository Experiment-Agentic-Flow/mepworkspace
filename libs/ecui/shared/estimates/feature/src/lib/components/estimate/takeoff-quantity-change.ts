import { EstimateItem } from '../../data/EstimateItem';
import { FormulaResult, VariableValue, FormulaTools} from '@hcworkspace/ecui/shared/formulas/model';
import { Pass, PassTable, PassType, PassValue } from '../../data/pass';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import {
  FieldPath,
  FieldUtils,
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

export interface LinkUnlinkStateService {
  linkAnnotationGroup: (groupId: string, takeoffId: string) => void; 
  unlinkTakeoffs: (unlinkTakeoffIds: UnlinkTakeoffId[]) => void;  
}

export class TakeoffQuantityChange {
  // set this whenever user changes the focus row
  public takeoffCalculatorEstimateItem: EstimateItem;
  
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

  public static getLinkedAnnotationsFromPasses(estimateItem: EstimateItem): string[] {
    const passes = PassTable.loadPassesByNumber(estimateItem.passesByNumber);
    const annotations: { [annotation: string]: boolean } = {};
    passes.forEach(pass => { 
      pass.values.forEach(pv => {
        if (pv.annotationId) {
          annotations[pv.annotationId] = true;
        }
      });
    });

    return Object.keys(annotations);
  }


  public replaceItemTakeoffQty(
    estimateItem: EstimateItem,
    resultValue: number,
    resultUnit: string,
    variableValues: VariableValue[],
    passRemark: string,
    passNumberReplaced: number
  ) {
    TakeoffQuantityChange.replaceItemTakeoffQtyStatic(
      estimateItem,
      resultValue,
      resultUnit,
      variableValues,
      passRemark,
      passNumberReplaced,
      this.unitRepository,
      this.translation,
      this.snackbarService,
      this.viewState,
      this.linkUnlinkStateService,
      this.takeoffCalculatorService,
      this.uiContext
    );
  }

  public static replaceItemTakeoffQtyStatic(
    estimateItem: EstimateItem,
    resultValue: number,
    resultUnit: string,
    variableValues: VariableValue[],
    passRemark: string,
    passNumberReplaced: number,
    unitRepository: UnitRepository,
    translation: TranslocoService,
    snackbarService: SnackbarService,
    viewState: ViewState,
    linkUnlinkStateService: LinkUnlinkStateService,
    takeoffCalculatorService: TakeoffCalculatorService,
    uiContext: { components: { component: any; data: any }[]}
  ) {
    const passKey = Pass.composePassNumberFieldName(passNumberReplaced);
    const replacedPass = estimateItem.passesByNumber[passKey];

    if (replacedPass) {
      const fieldName = EstimateItem.nameof("takeoffQuantity");
      const takeoffQuantity = estimateItem.takeoffQuantity ?? 0;
      const takeoffUnit = estimateItem.takeoffUnit ?? "";
      const annotationsBefore = TakeoffQuantityChange.getLinkedAnnotationsFromPasses(estimateItem);
      const oldValue = takeoffQuantity;
      const passValues: PassValue[] = [];
      const passResult = new PassValue(
        "",
        resultUnit,
        resultValue
      );

      if (variableValues) {
        variableValues.forEach((value) => {
          const passValue = new PassValue(value.name, value.unit, value.value, value.valueName, value.drawingId, value.annotationId);
          passValues.push(passValue);
        });
      }

      let passTable = new PassTable(estimateItem.passesByNumber);

      const newPass = passTable.replacePass(passNumberReplaced, replacedPass.type, passRemark, passValues, passResult);
      
      const newValue = passTable.getTotal(takeoffUnit, (value: number, fromUnit: string, toUnit: string) => unitRepository.doUnitConversion(value, fromUnit, toUnit));

      if (newValue === undefined) {
        TakeoffQuantityChange.showSnackbarStatic(snackbarService, translation.translate("passes.conversionErrorSnackbar"), SnackbarEntryMessageType.Error);
      } else {
        estimateItem.takeoffQuantity = newValue;
        estimateItem.passesByNumber = passTable.passesByNumber;

        const trackableChangeUpdate = estimateItem.recalcOnFieldChange(fieldName, oldValue, newValue);

        // special case when the takeoff qty did not chamge (maybe other fields did change)
        if (oldValue == estimateItem.takeoffQuantity) {
          FieldPath.setValueFromPropertyPath(trackableChangeUpdate.fromValues, fieldName, oldValue);
          FieldPath.setValueFromPropertyPath(trackableChangeUpdate.toValues, fieldName, estimateItem.takeoffQuantity);
        }

        trackableChangeUpdate.changeMethod = ChangeMethod.ReplacePass;

        trackableChangeUpdate.fromValues[EstimateItem.nameof("passesByNumber")] = { [passKey]: replacedPass };
        trackableChangeUpdate.toValues[EstimateItem.nameof("passesByNumber")] = { [passKey]: newPass };

        const annotationsAfter = TakeoffQuantityChange.getLinkedAnnotationsFromPasses(estimateItem);
        if (! estimateItem.takeoffId) {
          if (annotationsAfter.length) {
            estimateItem.takeoffId = FieldUtils.createGuidString();
            trackableChangeUpdate.fromValues[EstimateItem.nameof("takeoffId")] = "";
            trackableChangeUpdate.toValues[EstimateItem.nameof("takeoffId")] = estimateItem.takeoffId;
          }
        }

        viewState.applyUserTrackableChange(estimateItem, trackableChangeUpdate, true, uiContext);

        TakeoffQuantityChange.annotationsChangedStatic(linkUnlinkStateService, takeoffCalculatorService, estimateItem.takeoffId, annotationsBefore, annotationsAfter);
      }
    }
  }

  public removeItemTakeoffQty(
    estimateItem: EstimateItem,
    passNumberToRemove: number
  ) {
    const passKey = Pass.composePassNumberFieldName(passNumberToRemove);
    const removedPass = estimateItem.passesByNumber[passKey];

    if (removedPass) {
      const fieldName = EstimateItem.nameof("takeoffQuantity");
      const takeoffQuantity = estimateItem.takeoffQuantity ?? 0;
      const takeoffUnit = estimateItem.takeoffUnit ?? "";
      const annotationsBefore = TakeoffQuantityChange.getLinkedAnnotationsFromPasses(estimateItem);
      const oldValue = takeoffQuantity;
      
      let passTable = new PassTable(estimateItem.passesByNumber);

      passTable.removePass(passNumberToRemove);

      let newValue = passTable.getTotal(takeoffUnit, (value: number, fromUnit: string, toUnit: string) => this.unitRepository.doUnitConversion(value, fromUnit, toUnit));
      if (newValue === undefined) {
          this.showSnackbar(this.translation.translate("passes.conversionErrorSnackbar"), SnackbarEntryMessageType.Error);
      } else {      
          estimateItem.takeoffQuantity = newValue;      
          estimateItem.passesByNumber = passTable.passesByNumber;

          const trackableChangeUpdate = estimateItem.recalcOnFieldChange(fieldName, oldValue, newValue);
          trackableChangeUpdate.changeMethod = ChangeMethod.RemovePass;

          trackableChangeUpdate.fromValues[EstimateItem.nameof("passesByNumber")] = { [passKey]: removedPass };
          
          this.viewState.applyUserTrackableChange(estimateItem, trackableChangeUpdate, true, this.uiContext);

          const annotationsAfter = TakeoffQuantityChange.getLinkedAnnotationsFromPasses(estimateItem);
          this.annotationsChanged(estimateItem.takeoffId, annotationsBefore, annotationsAfter);    
      }  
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
      const takeoffQuantity = estimateItem.takeoffQuantity ?? 0;
      const takeoffUnit = estimateItem.takeoffUnit ?? "";

      const convertedValue = this.unitRepository.doUnitConversion(resultValue, resultUnit, takeoffUnit);
      let passType = PassType.Add;
      
      if (changeMethod === ChangeMethod.SubtractQuantity)
        passType = PassType.Subtract;
      else if (changeMethod === ChangeMethod.UpdateQuantity)
        passType = PassType.Update;
      
      if (convertedValue != undefined) {
        const fieldName = EstimateItem.nameof("takeoffQuantity");
        const annotationsBefore = TakeoffQuantityChange.getLinkedAnnotationsFromPasses(estimateItem);
        const oldValue = takeoffQuantity;

        const passValues: PassValue[] = [];
        const passResult = new PassValue(
          "",
          resultUnit,
          resultValue
        );

        if (variableValues) {
          variableValues.forEach((value) => {
            passValues.push(new PassValue(value.name, value.unit, value.value, value.valueName, value.drawingId, value.annotationId));
          });
        }
        
        let passTable = new PassTable(estimateItem.passesByNumber);

        const pass = passTable.addPass(passType, passRemark, passValues, passResult);
        pass.formulaId = formulaId;

        const newValue = passTable.getTotal(takeoffUnit, (value: number, fromUnit: string, toUnit: string) => this.unitRepository.doUnitConversion(value, fromUnit, toUnit));

        if (newValue === undefined) {
          this.showSnackbar(this.translation.translate("passes.conversionErrorSnackbar"), SnackbarEntryMessageType.Error);
        } else {        
          estimateItem.takeoffQuantity = newValue;
          estimateItem.passesByNumber = passTable.passesByNumber;

          const trackableChangeUpdate = estimateItem.recalcOnFieldChange(fieldName, oldValue, newValue);
          trackableChangeUpdate.changeMethod = changeMethod;

          const passKey = Pass.composePassNumberFieldName(pass.passNumber);
          trackableChangeUpdate.toValues[EstimateItem.nameof("passesByNumber")] = { [passKey]: pass };
          
          const annotationsAfter = TakeoffQuantityChange.getLinkedAnnotationsFromPasses(estimateItem);
          if (! estimateItem.takeoffId) {
            if (annotationsAfter.length) {
              estimateItem.takeoffId = FieldUtils.createGuidString();
              trackableChangeUpdate.fromValues[EstimateItem.nameof("takeoffId")] = "";
              trackableChangeUpdate.toValues[EstimateItem.nameof("takeoffId")] = estimateItem.takeoffId;
            }
          }
    
          this.viewState.applyUserTrackableChange(estimateItem, trackableChangeUpdate, true, this.uiContext);

          this.annotationsChanged(estimateItem.takeoffId, annotationsBefore, annotationsAfter);
        }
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
