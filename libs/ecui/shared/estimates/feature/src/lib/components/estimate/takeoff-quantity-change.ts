import { EstimateItem } from '../../data/EstimateItem';
import { FormulaResult, VariableValue, FormulaTools} from '@hcworkspace/ecui/shared/formulas/model';
import { Pass, PassTable, PassType, PassValue } from '../../data/pass';
import { UnitRepository, UnitTypeTypeName } from '@hcworkspace/ecui/shared/units/data-access';
import {
  FieldPath,
  FieldUtils,
  TwineException,
  UndoRedoStack,
} from '@hcworkspace/ecui/utils-common';
import {
  ChangeType,
  ChangeMethod,
  ValueAndUnit,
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

interface LinkUnlinkStateService {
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
    //public reportAnnotationsChanged: (changes: AnnotationsChange[]) => void,
    public undoRedoStack: UndoRedoStack,
    public uiContext: { components: { component: any; data: any }[]}) {
  }

  showSnackbar(message: string, messageType = SnackbarEntryMessageType.Success, actionType = SnackbarEntryActionType.None) {
    this.snackbarService.show("twineworkspace-estimates", messageType, message, actionType);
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

  public getLinkedAnnotationsFromPasses(estimateItem: EstimateItem): string[] {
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
    const passKey = Pass.composePassNumberFieldName(passNumberReplaced);
    const replacedPass = estimateItem.passesByNumber[passKey];

    if (replacedPass) {
      const fieldName = EstimateItem.nameof("takeoffQuantity");
      const takeoffQuantity = estimateItem.takeoffQuantity ?? 0;
      const takeoffUnit = estimateItem.takeoffUnit ?? "";
      const annotationsBefore = this.getLinkedAnnotationsFromPasses(estimateItem);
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
      
      const newValue = passTable.getTotal(takeoffUnit, (value: number, fromUnit: string, toUnit: string) => this.unitRepository.doUnitConversion(value, fromUnit, toUnit));

      if (newValue === undefined) {
        this.showSnackbar(this.translation.translate("passes.conversionErrorSnackbar"), SnackbarEntryMessageType.Error);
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

        const annotationsAfter = this.getLinkedAnnotationsFromPasses(estimateItem);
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
      const annotationsBefore = this.getLinkedAnnotationsFromPasses(estimateItem);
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

          const annotationsAfter = this.getLinkedAnnotationsFromPasses(estimateItem);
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

  applyTakeoffCalculatorResult(takeoffCalculatorResult: TakeoffCalculatorResult, changeMethod: ChangeMethod) {
    const estimateItem = this.takeoffCalculatorEstimateItem;
    if (!estimateItem) {
      return;
    }

    if (!takeoffCalculatorResult || !takeoffCalculatorResult.formulaResults || takeoffCalculatorResult.formulaResults.length < 1) {
      return;
    }
    
    const formulaResult: FormulaResult = takeoffCalculatorResult.formulaResults[0];
    const doUndo = (changeMethod != ChangeMethod.AnnotationUpdate);

    try {
      this.estimateDataAccess.batchUpdateBegin();

      if (doUndo) {      
        this.undoRedoStack.startBlock(
          this.uiContext,
          ChangeType.Update,
          changeMethod
        );
      }

      let value = formulaResult.value;
      let unit = formulaResult.unit;
      let formulaId = estimateItem.isAssemblyHeader ? "" : takeoffCalculatorResult.formulaId;
      
      this.updateItemTakeoffQty(estimateItem, value, unit, takeoffCalculatorResult.values, takeoffCalculatorResult.passRemark, formulaId, takeoffCalculatorResult.passNumber, changeMethod);

      if (estimateItem.isAssemblyHeader) {
        const memberResults = takeoffCalculatorResult.formulaResults.slice(1);
        const numberOfResults = Math.min(estimateItem.childItems.length, memberResults.length);
        for (let index = 0; index < numberOfResults; ++index) {
          value = memberResults[index].value;
          unit = memberResults[index].unit;
          this.updateItemTakeoffQty(estimateItem.childItems[index], value, unit, takeoffCalculatorResult.values, takeoffCalculatorResult.passRemark, "", takeoffCalculatorResult.passNumber, changeMethod);
        }
      }
    } catch (error) {
      TwineException.logException(error);
    } finally {
      if (doUndo) {      
        this.undoRedoStack.endBlock();
      }

      this.estimateDataAccess.batchUpdateEnd(() => {});

      this.takeoffCalculatorService.store(TakeoffCalculatorMessageKey.PassesChanged, new PassesChange(estimateItem.id, estimateItem.passesByNumber));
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
        const annotationsBefore = this.getLinkedAnnotationsFromPasses(estimateItem);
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
          
          const annotationsAfter = this.getLinkedAnnotationsFromPasses(estimateItem);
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

  public getChangesFromAnnotationUpdate(
    estimateItems: EstimateItem[],
    annotationId: string,
    countValueAndUnit: ValueAndUnit, 
    lengthValueAndUnit: ValueAndUnit, 
    areaValueAndUnit: ValueAndUnit): { estimateItem: EstimateItem, changes: { passNumber: number, passValues: PassValue[]}[]}[] {
    const estimateItemChanges: { estimateItem: EstimateItem, changes: { passNumber: number, passValues: PassValue[]}[]}[] = [];
    const repositoryByKey = this.unitRepository.getRepositoryByKey();

    estimateItems.forEach((estimateItem) => {
      let changes: { passNumber: number, passValues: PassValue[]}[] = [];
      Object.values(estimateItem.passesByNumber).forEach((pass) => {
        let change: { passNumber: number, passValues: PassValue[]} =  { passNumber: pass.passNumber, passValues: []};
        pass.values.forEach((passValue) => {
          if (passValue.annotationId === annotationId) {
            const unitByCode = repositoryByKey.getByKey(passValue.unit);
            if (unitByCode) {
              let valueAndUnit: ValueAndUnit;
              if (unitByCode.unitTypeDisplayName === UnitTypeTypeName.Count) {
                valueAndUnit = countValueAndUnit;
              } else if (unitByCode.unitTypeDisplayName === UnitTypeTypeName.Length) {
                valueAndUnit = lengthValueAndUnit;
              } else if (unitByCode.unitTypeDisplayName === UnitTypeTypeName.Area) {
                valueAndUnit = areaValueAndUnit;
              }

              if (valueAndUnit) {
                let value = this.unitRepository.doUnitConversion(valueAndUnit.value, valueAndUnit.unit, passValue.unit);         
                if (Math.abs(passValue.value - value) > 0.0000001) {
                  // create a new passValue with the new count or length or area
                  change.passValues.push(new PassValue(passValue.name, passValue.unit, value, passValue.valueName, passValue.drawingId, passValue.annotationId));
                }
              }
            } 
          }
        });

        if (change.passValues.length) {
          changes.push(change);
        }
      });
  
      if (changes.length) {
        estimateItemChanges.push({ estimateItem: estimateItem, changes: changes})
      }
    });    

    return estimateItemChanges;
  }
}
