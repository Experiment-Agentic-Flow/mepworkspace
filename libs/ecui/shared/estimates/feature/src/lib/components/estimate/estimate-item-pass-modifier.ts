import { EstimateItem } from '../../data/EstimateItem';
import { Pass, PassTable, PassType, PassValue } from '../../data/pass';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import {
  FieldPath,
  FieldUtils,
} from '@hcworkspace/ecui/utils-common';
import {
  ChangeMethod,
} from '@hcworkspace/ecui/utils-common-model';
import {
  ViewState,
} from '@hcworkspace/ecui/ui-common';

export const PASS_NOT_FOUND = 'PASS_NOT_FOUND';
export const CONVERSION_ERROR = 'CONVERSION_ERROR';

export class EstimateItemPassModifier {  
  public replaceItemTakeoffQty(
    estimateItem: EstimateItem,
    resultValue: number,
    resultUnit: string,
    passValues: PassValue[],
    passRemark: string,
    passNumberReplaced: number,
    unitRepository: UnitRepository,
    viewState: ViewState,
    uiContext: {components: { component: any; data: any }[]}
  ) : {
    failureReason : string | undefined;
    annotationsBefore? : string[];
    annotationsAfter? : string[];
  } {
    const passKey = Pass.composePassNumberFieldName(passNumberReplaced);
    const replacedPass = estimateItem.passesByNumber[passKey];

    if (!replacedPass) {
      return { failureReason: PASS_NOT_FOUND };
    }

    const fieldName = EstimateItem.nameof('takeoffQuantity');
    const takeoffUnit = estimateItem.takeoffUnit ?? '';
    const annotationsBefore = EstimateItemPassModifier.getLinkedAnnotationsFromPasses(estimateItem);
    const existingTakeoffQuantity = estimateItem.takeoffQuantity ?? 0;
    const passResult = new PassValue(
      '',
      resultUnit,
      resultValue
    );

    let passTable = new PassTable(estimateItem.passesByNumber);

    const newPass = passTable.replacePass(passNumberReplaced, replacedPass.type, passRemark, passValues, passResult);
    
    const newValue = passTable.getTotal(takeoffUnit, (value: number, fromUnit: string, toUnit: string) => unitRepository.doUnitConversion(value, fromUnit, toUnit));

    if (newValue === undefined) {
      return { failureReason: CONVERSION_ERROR };
    }

    estimateItem.takeoffQuantity = newValue;
    estimateItem.passesByNumber = passTable.passesByNumber;

    const trackableChangeUpdate = estimateItem.recalcOnFieldChange(fieldName, existingTakeoffQuantity, newValue);

    // special case when the takeoff qty did not chamge (maybe other fields did change)
    if (existingTakeoffQuantity == estimateItem.takeoffQuantity) {
      FieldPath.setValueFromPropertyPath(trackableChangeUpdate.fromValues, fieldName, existingTakeoffQuantity);
      FieldPath.setValueFromPropertyPath(trackableChangeUpdate.toValues, fieldName, estimateItem.takeoffQuantity);
    }

    trackableChangeUpdate.changeMethod = ChangeMethod.ReplacePass;
    trackableChangeUpdate.fromValues[EstimateItem.nameof('passesByNumber')] = { [passKey]: replacedPass };
    trackableChangeUpdate.toValues[EstimateItem.nameof('passesByNumber')] = { [passKey]: newPass };

    // Allow for communication with the takeoff calculator service in order to sync the measurment changes
    const annotationsAfter = EstimateItemPassModifier.getLinkedAnnotationsFromPasses(estimateItem);
    if (!estimateItem.takeoffId) {
      if (annotationsAfter.length) {
        estimateItem.takeoffId = FieldUtils.createGuidString();
        trackableChangeUpdate.fromValues[EstimateItem.nameof('takeoffId')] = '';
        trackableChangeUpdate.toValues[EstimateItem.nameof('takeoffId')] = estimateItem.takeoffId;
      }
    }

    viewState.applyUserTrackableChange(estimateItem, trackableChangeUpdate, true, uiContext);

    return { failureReason: undefined, annotationsBefore, annotationsAfter };
  }

  public removeItemTakeoffQty(
    estimateItem: EstimateItem,
    passNumberToRemove: number,
    unitRepository: UnitRepository,
    viewState: ViewState,
    uiContext: {components: { component: any; data: any }[]}
  ) : {
    failureReason : string | undefined;
    annotationsBefore? : string[];
    annotationsAfter? : string[];
  } {
    const passKey = Pass.composePassNumberFieldName(passNumberToRemove);
    const removedPass = estimateItem.passesByNumber[passKey];

    if (!removedPass) {
      return { failureReason: PASS_NOT_FOUND };
    }
    const fieldName = EstimateItem.nameof('takeoffQuantity');
    const oldTakeoffQuantity = estimateItem.takeoffQuantity ?? 0;
    const takeoffUnit = estimateItem.takeoffUnit ?? '';
    const annotationsBefore = EstimateItemPassModifier.getLinkedAnnotationsFromPasses(estimateItem);
    
    let passTable = new PassTable(estimateItem.passesByNumber);

    passTable.removePass(passNumberToRemove);

    let newValue = passTable.getTotal(takeoffUnit, (value: number, fromUnit: string, toUnit: string) => unitRepository.doUnitConversion(value, fromUnit, toUnit));
    if (newValue === undefined) {
      return { failureReason: CONVERSION_ERROR };
    }     
    
    estimateItem.takeoffQuantity = newValue;      
    estimateItem.passesByNumber = passTable.passesByNumber;

    const trackableChangeUpdate = estimateItem.recalcOnFieldChange(fieldName, oldTakeoffQuantity, newValue);
    trackableChangeUpdate.changeMethod = ChangeMethod.RemovePass;

    trackableChangeUpdate.fromValues[EstimateItem.nameof('passesByNumber')] = { [passKey]: removedPass };
    
    viewState.applyUserTrackableChange(estimateItem, trackableChangeUpdate, true, uiContext);

    const annotationsAfter = EstimateItemPassModifier.getLinkedAnnotationsFromPasses(estimateItem);
    
    return { failureReason: undefined, annotationsBefore, annotationsAfter };
  }

  public updateItemTakeoffQty(
    estimateItem: EstimateItem,
    resultValue: number,
    resultUnit: string,
    passValues: PassValue[],
    passRemark: string,
    formulaId: string,
    changeMethod: ChangeMethod,
    unitRepository: UnitRepository,
    viewState: ViewState,
    uiContext: {components: { component: any; data: any }[]}
  ) : {
    failureReason : string | undefined;
    annotationsBefore? : string[];
    annotationsAfter? : string[];
  } {
    const oldTakeoffQuantity = estimateItem.takeoffQuantity ?? 0;
    const takeoffUnit = estimateItem.takeoffUnit ?? '';

    const convertedValue = unitRepository.doUnitConversion(resultValue, resultUnit, takeoffUnit);      
    if (!convertedValue) {
      return { failureReason: CONVERSION_ERROR };
    }

    let passType = PassType.Add;      
    if (changeMethod === ChangeMethod.SubtractQuantity) {
      passType = PassType.Subtract;
    } else if (changeMethod === ChangeMethod.UpdateQuantity) {
      passType = PassType.Update;
    }

    const fieldName = EstimateItem.nameof('takeoffQuantity');
    const annotationsBefore = EstimateItemPassModifier.getLinkedAnnotationsFromPasses(estimateItem);

    const passResult = new PassValue(
      '',
      resultUnit,
      resultValue
    );
    
    let passTable = new PassTable(estimateItem.passesByNumber);

    const pass = passTable.addPass(passType, passRemark, passValues, passResult);
    pass.formulaId = formulaId;

    const newValue = passTable.getTotal(takeoffUnit, (value: number, fromUnit: string, toUnit: string) => unitRepository.doUnitConversion(value, fromUnit, toUnit));
    if (newValue === undefined) {
      return { failureReason: CONVERSION_ERROR };
    }
    console.log('Remove Pass - New Takeoff Qty: ', newValue);

    estimateItem.takeoffQuantity = newValue;
    estimateItem.passesByNumber = passTable.passesByNumber;
    console.log('Remove Pass - New Passes: ', estimateItem.passesByNumber);

    const trackableChangeUpdate = estimateItem.recalcOnFieldChange(fieldName, oldTakeoffQuantity, newValue);
    trackableChangeUpdate.changeMethod = changeMethod;

    const passKey = Pass.composePassNumberFieldName(pass.passNumber);
    trackableChangeUpdate.toValues[EstimateItem.nameof('passesByNumber')] = { [passKey]: pass };
    
    const annotationsAfter = EstimateItemPassModifier.getLinkedAnnotationsFromPasses(estimateItem);
    if (!estimateItem.takeoffId) {
      if (annotationsAfter.length) {
        estimateItem.takeoffId = FieldUtils.createGuidString();
        trackableChangeUpdate.fromValues[EstimateItem.nameof('takeoffId')] = '';
        trackableChangeUpdate.toValues[EstimateItem.nameof('takeoffId')] = estimateItem.takeoffId;
      }
    }

    viewState.applyUserTrackableChange(estimateItem, trackableChangeUpdate, true, uiContext);

    return { failureReason: undefined, annotationsBefore, annotationsAfter };  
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
}
