import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  SimpleChange
} from '@angular/core';
// tslint:disable-next-line: nx-enforce-module-boundaries
import {
  Cost as CostItem,
  CostTypeFlags,
  AdjustmentMethod,
  CostItemFlags,
  ConversionUnitKey
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { TrackableChangeUpdate } from '@hcworkspace/ecui/ui-common';
import { FieldPath, FlagField, FormatParse } from '@hcworkspace/ecui/utils-common';

// this is a minimal class to handle costItems on Libraries
// will extend this eventually
export class RecalcOnChanges {
  public static calculateAdjustedFromBase(baseValue: number, adjustment: number, method: AdjustmentMethod): number {
    baseValue = Object.defaultIfUndefined<number>(baseValue, 0);
    adjustment = Object.defaultIfUndefined<number>(adjustment, 0);
    method = Object.defaultIfUndefined<number>(method, AdjustmentMethod.None);

    let adjustedValue = baseValue; //the default is no adjustment

    switch (method) {
      case AdjustmentMethod.Multiply:
        adjustedValue = baseValue * (adjustment === 0 ? 1 : adjustment);
        break;

      case AdjustmentMethod.MarkupPercent:
        adjustedValue = baseValue * (1 + adjustment / 100);
        break;

      case AdjustmentMethod.MarkupAmount:
        adjustedValue = baseValue + adjustment;
        break;

      case AdjustmentMethod.DiscountPercent:
        adjustedValue = baseValue * (1 - adjustment / 100);
        break;

      case AdjustmentMethod.DiscountAmount:
        adjustedValue = baseValue - adjustment;
        break;

      case AdjustmentMethod.MarginPercent:
        if (adjustment < 100) adjustedValue = baseValue / (1 - adjustment / 100);
        break;
    }

    return this.fixFractionalErrors(adjustedValue);
  }

  public static calculateBaseFromAdjusted(adjustedValue: number, adjustment: number, method: AdjustmentMethod): number {
    adjustedValue = Object.defaultIfUndefined<number>(adjustedValue, 0);
    adjustment = Object.defaultIfUndefined<number>(adjustment, 0);
    method = Object.defaultIfUndefined<number>(method, AdjustmentMethod.None);

    let baseValue = adjustedValue; //the default is no adjustment

    switch (method) {
      case AdjustmentMethod.Multiply:
        baseValue = adjustedValue / (adjustment === 0 ? 1 : adjustment);
        break;

      case AdjustmentMethod.MarkupPercent:
        if (1 + adjustment / 100 !== 0) baseValue = adjustedValue / (1 + adjustment / 100);
        break;

      case AdjustmentMethod.MarkupAmount:
        baseValue = adjustedValue - adjustment;
        break;

      case AdjustmentMethod.DiscountPercent:
        if (1 - adjustment / 100 !== 0) baseValue = adjustedValue / (1 - adjustment / 100);
        break;

      case AdjustmentMethod.DiscountAmount:
        baseValue = adjustedValue + adjustment;
        break;

      case AdjustmentMethod.MarginPercent:
        baseValue = adjustedValue * (1 - adjustment / 100);
        break;
    }

    return this.fixFractionalErrors(baseValue);
  }

  // tslint:disable: no-bitwise
  // NOTE: this does not actually change any fields - it returns a set of changes to apply
  static recalcCostItem(costItem: CostItem, fieldName: string, newValue: number): TrackableChangeUpdate {
    const nameof = <T>(name: keyof T) => name;
    const trackableChangeUpdate = new TrackableChangeUpdate("","", "costItem", fieldName);
    // Some UTs have undef costType
    // TODO: Whoever wrote them please fix
    const quantityAdjustmentMethod = costItem.costType?.quantityAdjustmentMethod;
    const conversionIsZeroIsOne = FlagField.testFlag(costItem.costType?.conversionFlags, CostTypeFlags.ConversionZeroIsOne);

    switch (fieldName) {
      case nameof<CostItem>("rate"): {
        const rate = newValue;
        const quantityAdjustment = Object.defaultIfUndefined<number>(costItem.quantityAdjustment, 0);
        let conversion = Object.defaultIfUndefined<number>(costItem.conversion, 0);
        if (conversionIsZeroIsOne && conversion === 0) 
          conversion = 1;

        const newUnitCost = RecalcOnChanges.calculateAdjustedFromBase(
          rate * conversion,
          quantityAdjustment,
          quantityAdjustmentMethod
        );
        const oldUnitCost = Object.defaultIfUndefined<number>(costItem.unitCost, 0);
        if (newUnitCost !== oldUnitCost) 
          trackableChangeUpdate.addFieldChange(FieldPath.nameof<CostItem>("unitCost"), oldUnitCost, newUnitCost);

        break;
      }

      case nameof<CostItem>("conversionInverted"):
      case nameof<CostItem>("conversionByUnit"):
      case nameof<CostItem>("conversion"): {
        const rate = Object.defaultIfUndefined<number>(costItem.rate, 0);
        const quantityAdjustment = Object.defaultIfUndefined<number>(costItem.quantityAdjustment, 0);
        let conversion = newValue;
        if (fieldName === nameof<CostItem>("conversionInverted")) {
          conversion = newValue ? 1/newValue : 0;
        } else if (fieldName === nameof<CostItem>("conversionByUnit")) {
          if (costItem.conversionByUnitIsInverted)
            conversion = newValue ? 1/newValue : 0;
        }

        if (conversionIsZeroIsOne && conversion === 0) 
          conversion = 1;

        if (rate !== 0) {
          const newUnitCost = RecalcOnChanges.calculateAdjustedFromBase(
            rate * conversion,
            quantityAdjustment,
            quantityAdjustmentMethod
          );
          const oldUnitCost = Object.defaultIfUndefined<number>(costItem.unitCost, 0);
          if (newUnitCost !== oldUnitCost) 
            trackableChangeUpdate.addFieldChange(FieldPath.nameof<CostItem>("unitCost"), oldUnitCost, newUnitCost);
        }
        break;
      }

      case nameof<CostItem>("unitCost"): {
        const newUnitCost = newValue;
        const quantityAdjustment = Object.defaultIfUndefined<number>(costItem.quantityAdjustment, 0);
        const changeConversionOnUnitCostUpdate = ! FlagField.testFlag(costItem.costType?.conversionFlags, CostTypeFlags.ConversionDoNotRecalc);

        if (changeConversionOnUnitCostUpdate) {
          const rate = Object.defaultIfUndefined<number>(costItem.rate, 0);
          if (rate !== 0) {
            const newConversion = RecalcOnChanges.calculateBaseFromAdjusted(
              newUnitCost / rate,
              quantityAdjustment,
              quantityAdjustmentMethod
            );
            const oldConversion = Object.defaultIfUndefined<number>(costItem.conversion, 0);
            if (newConversion !== oldConversion) 
              trackableChangeUpdate.addFieldChange(FieldPath.nameof<CostItem>("conversion"), oldConversion, newConversion);
          }
        } else {
          let conversion = Object.defaultIfUndefined<number>(costItem.conversion, 0);
          if (conversionIsZeroIsOne && conversion === 0) 
            conversion = 1;

          if (conversion !== 0) {
            const newRate = RecalcOnChanges.calculateBaseFromAdjusted(
              newUnitCost / conversion,
              quantityAdjustment,
              quantityAdjustmentMethod
            );
            const oldRate = Object.defaultIfUndefined<number>(costItem.rate, 0);

            if (newRate !== oldRate) 
              trackableChangeUpdate.addFieldChange(FieldPath.nameof<CostItem>("rate"), oldRate, newRate);
          }
        }
        break;
      }

      case nameof<CostItem>("quantityAdjustment"): {
        const quantityAdjustment = newValue;
        const rate = costItem.rate;
        let conversion = Object.defaultIfUndefined<number>(costItem.conversion, 0);
        if (conversionIsZeroIsOne && conversion === 0) 
            conversion = 1;

        const newUnitCost = RecalcOnChanges.calculateAdjustedFromBase(
          rate * conversion,
          quantityAdjustment,
          quantityAdjustmentMethod
        );
        const oldUnitCost = Object.defaultIfUndefined<number>(costItem.unitCost, 0);
        if (newUnitCost !== oldUnitCost) 
          trackableChangeUpdate.addFieldChange(FieldPath.nameof<CostItem>("unitCost"), oldUnitCost, newUnitCost);
        break;
      }
    }

    return trackableChangeUpdate;
  }

  static conversionFieldChange(costItem: CostItem, fieldName: string, value: number | string | boolean): { fieldName: string, value: number | string | boolean, /*changedValues: object,*/ changedUiFields: object} {
    const nameof = <T>(name: keyof T) => name;

    let numberValue = typeof value == "number" ? value : 0;
    let booleanValue = typeof value == "boolean" ? value : false;
    let stringValue = typeof value == "string" ? value : "";
    if (fieldName === nameof<CostItem>("conversionInverted")) {
      return {fieldName: nameof<CostItem>("conversion"), value:  numberValue ? 1/numberValue : 0, /*changedValues: {},*/ changedUiFields: {}};
    } else if (fieldName === nameof<CostItem>("conversionByUnit")) {
      let value = numberValue;
      if (costItem.conversionByUnitIsInverted)
        value = numberValue ? 1/numberValue : 0;

      return {fieldName: nameof<CostItem>("conversion"), value:  value, /*changedValues: {},*/ changedUiFields: {}};
    } else if (fieldName === nameof<CostItem>("conversion")) {
      return {fieldName: nameof<CostItem>("conversion"), value:  numberValue, /*changedValues: {},*/ changedUiFields: {}};
    } else if (fieldName === nameof<CostItem>("conversionUnit")) {
      let changedUiFields = {};
      costItem.flags = FlagField.setOrClearFlag(costItem.flags, CostItemFlags.showConversionInverted, stringValue == ConversionUnitKey.QtyPerTime);
      // the values of changed UI fields are not used, we just need the fieldname
      changedUiFields[nameof<CostItem>("conversionByUnit")] = 0;
      return {fieldName: nameof<CostItem>("flags"), value: costItem.flags, /*changedValues: {},*/ changedUiFields: changedUiFields};
    } else if (fieldName === nameof<CostItem>("rate") || fieldName === nameof<CostItem>("unitCost")) {
      let changedUiFields = {};

      // the values of changed UI fields are not used, we just need the fieldname
      changedUiFields[nameof<CostItem>("conversionByUnit")] = 0;
      
      return {fieldName: fieldName, value: numberValue, /*changedValues: {},*/ changedUiFields: changedUiFields};
    }

    return undefined;
  }


  // need a cleaner solution
  static fixFractionalErrors(value: number): number {
    // just return if it was an integer
    if (Math.ceil(value) === value) return value;
    if (Math.ceil(value) === value) 
      return value;

    const factor = 1000000;
    const roundingPlace = 6;
    const fixed = Math.round(value * factor) / factor;
    console.log('Fixed = ' + fixed);
    //return if 'fixed' is an integer
    if (Math.ceil(fixed) === fixed) return fixed;
    if (Math.ceil(fixed) === fixed) 
      return fixed;

    const partsFixed = fixed.toString().split('.');

    if (partsFixed.length === 1) return fixed;
    if (partsFixed.length === 1) 
      return fixed;

    const partsValue = value.toString().split('.');

    if (partsValue.length === 1) return fixed;
    if (partsValue.length === 1) 
      return fixed;

    const decimalsOfValue = partsValue[1];
    const decimalsOfFixed = partsFixed[1];
    console.log('decimalsOfValue = ' + decimalsOfValue);
    console.log('decimalsOfFixed = ' + decimalsOfFixed);
    //console.log('decimalsOfValue = ' + decimalsOfValue);
    //console.log('decimalsOfFixed = ' + decimalsOfFixed);

    // did our rounding operation shorten the decimal places at all?
    // if not, just return value - our whole point was to change things like 2.49999999998432 to 2.5
    // but there is no point changeing 3.333333333333333333 to 3.333333 or 2.4567389405736342 to 2.456739
    if (decimalsOfFixed === decimalsOfValue.substring(0, roundingPlace - 1)) return value;
    if (decimalsOfFixed === decimalsOfValue.substring(0, roundingPlace - 1)) 
      return value;

    const butLastFixed = decimalsOfFixed.substr(0, decimalsOfFixed.length - 1);
    const butLastValue = decimalsOfValue.substr(0, decimalsOfFixed.length - 1);

    console.log('butLastFixed = ' + butLastFixed);
    console.log('butLastValue = ' + butLastValue);
    console.log('value-fixed = ' + Math.abs(value - fixed));
    console.log('(1/factor) = ' + 1 / factor);
    //console.log('butLastFixed = ' + butLastFixed);
    //console.log('butLastValue = ' + butLastValue);
    //console.log('value-fixed = ' + Math.abs(value - fixed));
    //console.log('(1/factor) = ' + 1 / factor);

    if (butLastFixed === butLastValue && Math.abs(value - fixed) < 1 / factor) return value;
    if (butLastFixed === butLastValue && Math.abs(value - fixed) < 1 / factor) 
      return value;

    console.log('returning fixed!!!!!!!');
    //console.log('returning fixed!!!!!!!');
    return fixed;
  }
}
