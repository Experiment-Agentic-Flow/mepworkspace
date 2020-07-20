import { Component, Input, Output, EventEmitter, OnInit, OnChanges, OnDestroy, SimpleChanges, SimpleChange } from "@angular/core";
import { Item } from "libs/twine-libraries/src/lib/models/viewmodel/item";
import { Cost as CostItem, CostTypeFlags } from "libs/twine-libraries/src/lib/models/viewmodel/cost";
import { AdjustmentMethod } from "libs/twine-libraries/src/lib/models/viewmodel/cost";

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
            adjustedValue = baseValue * (adjustment == 0 ? 1 : adjustment);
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
            if (adjustment < 100)
                adjustedValue = baseValue / (1 - adjustment / 100);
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
            baseValue = adjustedValue / (adjustment == 0 ? 1 : adjustment);
            break;

        case AdjustmentMethod.MarkupPercent:
            if (1 + adjustment / 100 != 0)
                baseValue = adjustedValue / (1 + adjustment / 100);
            break;

        case AdjustmentMethod.MarkupAmount:
            baseValue = adjustedValue - adjustment;
            break;

        case AdjustmentMethod.DiscountPercent:
            if (1 - adjustment / 100 != 0)
                baseValue = adjustedValue / (1 - adjustment / 100);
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

  
    // NOTE: this does not actually change any fields - it returns a set of changes to apply
    static recalcCostItem(costItem: CostItem, fieldName: string, newValue: number): Object /*SimpleChanges*/ {
      let nameof = <T>(name: keyof T) => name;
      //let changes: SimpleChanges = {};
      let changes: any = {};
      let quantityAdjustmentMethod = costItem.costType.quantityAdjustmentMethod;
      let conversionIsZeroIsOne = (costItem.costType.conversionFlags & CostTypeFlags.ConversionZeroIsOne) != 0;

      switch (fieldName) {
          case nameof<CostItem>("rate"):
          {
              let rate = newValue;
              let quantityAdjustment = Object.defaultIfUndefined<number>(costItem.quantityAdjustment, 0);
              let conversion = Object.defaultIfUndefined<number>(costItem.conversion, 0); 
              if (conversionIsZeroIsOne && conversion == 0)
                  conversion = 1;

              let newUnitCost = RecalcOnChanges.calculateAdjustedFromBase(rate * conversion, quantityAdjustment, quantityAdjustmentMethod);
              let oldUnitCost = Object.defaultIfUndefined<number>(costItem.unitCost, 0);
              if (newUnitCost != oldUnitCost)
                  changes.unitCost = newUnitCost;//new SimpleChange(oldUnitCost, newUnitCost, false);

              break;
          }

          case nameof<CostItem>("conversion"):
          {
              let rate = Object.defaultIfUndefined<number>(costItem.rate, 0);
              let quantityAdjustment = Object.defaultIfUndefined<number>(costItem.quantityAdjustment, 0);
              let conversion = newValue;
              if (conversionIsZeroIsOne && conversion == 0)
                  conversion = 1;

              if (rate !== 0) {
                  let newUnitCost = RecalcOnChanges.calculateAdjustedFromBase(rate * conversion, quantityAdjustment, quantityAdjustmentMethod);
                  let oldUnitCost = Object.defaultIfUndefined<number>(costItem.unitCost, 0);
                  if (newUnitCost != oldUnitCost)
                      changes.unitCost = newUnitCost;//new SimpleChange(oldUnitCost, newUnitCost, false);
              }
              break;
          }
  
          case nameof<CostItem>("unitCost"):
          {
              let newUnitCost = newValue;
              let quantityAdjustment = Object.defaultIfUndefined<number>(costItem.quantityAdjustment, 0);
              let changeConversionOnUnitCostUpdate = ! (costItem.costType.conversionFlags & CostTypeFlags.ConversionDoNotRecalc);
              
              if (changeConversionOnUnitCostUpdate) {
                  let rate = Object.defaultIfUndefined<number>(costItem.rate, 0);
                  if (rate !== 0) { 
                    let newConversion = RecalcOnChanges.calculateBaseFromAdjusted(newUnitCost / rate, quantityAdjustment, quantityAdjustmentMethod);
                    let oldConversion = Object.defaultIfUndefined<number>(costItem.conversion, 0);
                    if (newConversion != oldConversion)
                        changes.conversion = newConversion;//new SimpleChange(oldConversion, newConversion, false);
                  }
              } else {
                  let conversion = Object.defaultIfUndefined<number>(costItem.conversion, 0);
                  if (conversionIsZeroIsOne && conversion == 0)
                      conversion = 1;

                  if (conversion != 0) { 
                      let newRate = RecalcOnChanges.calculateBaseFromAdjusted(newUnitCost / conversion, quantityAdjustment, quantityAdjustmentMethod);
                      let oldRate = Object.defaultIfUndefined<number>(costItem.rate, 0);
  
                      if (newRate != oldRate)
                          changes.rate = newRate;//new SimpleChange(oldConversion, newConversion, false);
                  }
              }
              break;
          }

          case nameof<CostItem>("quantityAdjustment"):
          {
              let quantityAdjustment = newValue;
              let rate = costItem.rate;
              let conversion = Object.defaultIfUndefined<number>(costItem.conversion, 0);
              if (conversionIsZeroIsOne && conversion == 0)
                  conversion = 1;

              let newUnitCost = RecalcOnChanges.calculateAdjustedFromBase(rate * conversion, quantityAdjustment, quantityAdjustmentMethod);
              let oldUnitCost = Object.defaultIfUndefined<number>(costItem.unitCost, 0);
              if (newUnitCost != oldUnitCost)
                  changes.unitCost = newUnitCost;//new SimpleChange(oldUnitCost, newUnitCost, false);
              break;
          }
      }

        return changes;
    }

    // need a cleaner solution
    static fixFractionalErrors(value: number): number {
        let factor = 1000000;
        let fixed = Math.round(value * factor)/factor;  
        return fixed;    
    }
}

