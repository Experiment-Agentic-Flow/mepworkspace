import { Component, Input, Output, EventEmitter, OnInit, OnChanges, OnDestroy, SimpleChanges, SimpleChange } from "@angular/core";
import { ItemVM as Item } from "apps/twineui/src/app/viewModel/item";
import { CostVM as CostItem, ConversionFlags } from "apps/twineui/src/app/viewModel/cost";
import { AdjustmentMethod } from "apps/twineui/src/app/viewModel/cost";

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


  static recalcCostItem(costItem: CostItem, fieldName: string, newValue: number): Object /*SimpleChanges*/ {
      let nameof = <T>(name: keyof T) => name;
      //let changes: SimpleChanges = {};
      let changes: any = {};
      let quantityAdjustmentMethod = costItem.costType.quantityAdjustmentMethod;
      let conversionIsZeroIsOne = (costItem.costType.conversionFlags & ConversionFlags.ZeroIsOne) != 0;

      switch (fieldName) {
          case nameof<CostItem>("rate"):
          {
              let newRate = newValue;
              let conversion = Object.defaultIfUndefined<number>(costItem.conversion, 0); 
              if (conversionIsZeroIsOne && conversion == 0)
                  conversion = 1;

              let conversionAdjusted = RecalcOnChanges.calculateAdjustedFromBase(conversion, costItem.quantityAdjustment, quantityAdjustmentMethod);
              
              let newUnitCost = newRate * Object.defaultIfUndefined<number>(conversionAdjusted, 0);
              let oldUnitCost = Object.defaultIfUndefined<number>(costItem.unitCost, 0);
              if (newUnitCost != oldUnitCost)
                  changes.unitCost = newUnitCost;//new SimpleChange(oldUnitCost, newUnitCost, false);

              break;
          }

          case nameof<CostItem>("conversion"):
          {
              let newConversion = newValue;
              let conversionAdjusted = RecalcOnChanges.calculateAdjustedFromBase(newConversion, costItem.quantityAdjustment, quantityAdjustmentMethod);

              if (conversionIsZeroIsOne && conversionAdjusted == 0)
                  conversionAdjusted = 1;

              if (costItem.rate != 0 && costItem.rate != undefined) {
                  let newUnitCost = costItem.rate * Object.defaultIfUndefined<number>(conversionAdjusted, 0);
                  let oldUnitCost = Object.defaultIfUndefined<number>(costItem.unitCost, 0);
                  if (newUnitCost != oldUnitCost)
                    changes.unitCost = newUnitCost;//new SimpleChange(oldUnitCost, newUnitCost, false);
              }

              break;
          }
  
          case nameof<CostItem>("unitCost"):
          {
              let newUnitCost = newValue;
              if (costItem.rate != 0 && costItem.rate != undefined) {
                  let changeConversionOnUnitCostUpdate = ! (costItem.costType.conversionFlags & ConversionFlags.DoNotRecalc);
                  
                  if (changeConversionOnUnitCostUpdate) {
                      let conversionAdjusted = newUnitCost / costItem.rate;
                      let newConversion = RecalcOnChanges.calculateBaseFromAdjusted(conversionAdjusted, costItem.quantityAdjustment, quantityAdjustmentMethod);
                      let oldConversion = Object.defaultIfUndefined<number>(costItem.conversion, 0);
                      if (newConversion != oldConversion)
                          changes.conversion = newConversion;//new SimpleChange(oldConversion, newConversion, false);
                  } else {
                      let oldRate = costItem.rate;
                      let newRate = RecalcOnChanges.calculateBaseFromAdjusted(newUnitCost, costItem.quantityAdjustment, quantityAdjustmentMethod);
                      let conversion = Object.defaultIfUndefined<number>(costItem.conversion, 0);
                      if (conversionIsZeroIsOne && conversion == 0)
                          conversion = 1;
    
                      if (conversion)
                          newRate = newRate / conversion;

                      if (newRate != oldRate)
                          changes.rate = newRate;//new SimpleChange(oldConversion, newConversion, false);

                  }
              }
              break;
          }

          case nameof<CostItem>("quantityAdjustment"):
          {
              // quantityAdjustment is:
              // for Material: Waste
              // for Labor and Equip: Factor
              let newQuantityAdjustment = newValue;
              let conversion = Object.defaultIfUndefined<number>(costItem.conversion, 0);
              if (conversionIsZeroIsOne && conversion == 0)
                  conversion = 1;

              let rateAdjusted = costItem.rate * conversion;
              
              let newUnitCost = RecalcOnChanges.calculateAdjustedFromBase(rateAdjusted, newQuantityAdjustment, quantityAdjustmentMethod);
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

