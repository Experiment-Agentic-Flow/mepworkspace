// import { Estimate } from "./Estimate";
// import { EstimateItem, EstimateItemGroupRow } from "./EstimateItem";
// import { WbsItemLike as WbsItem } from "./WbsLike";
// import { WbsType } from "./WbsType"
// import { CostItem } from "./CostItem"
// import { FieldPath } from "../field/FieldPath";
// import { Undefined } from './estimateitem'

// export class FieldChange {
//     fieldName: string;
//     oldValue: number | string | boolean | Date | CostItem;  
//     newValue: number | string | boolean | Date | CostItem;

//     constructor(fieldName: string, newValue: number | string | boolean | Date | CostItem, oldValue?: number | string | boolean | Date | CostItem) {
//         this.fieldName = fieldName;
//         this.newValue = newValue;
//         this.oldValue = oldValue;
//     }
// }

// export class FieldChangeSet {
//     fieldChanges: FieldChange[];

//     constructor() {
//         this.fieldChanges = [];
//     }

//     addChange(fieldChange: FieldChange) {
//         this.fieldChanges.push(fieldChange);

//     }
    
//     addChanges(fieldChangeSet: FieldChangeSet) {
//       fieldChangeSet.fieldChanges.forEach(change => this.addChange(change));
//     }

//     getChange(fieldName: string): FieldChange {
//         return this.fieldChanges.firstOrDefault(change => change.fieldName == fieldName);
//     }

//     hasChange(fieldName: string): boolean {
//         return this.fieldChanges.any(change => change.fieldName == fieldName);
//     }

//     applyChange(dataItem: object, fieldChange: FieldChange) {
//         FieldPath.setValueFromPropertyPath(dataItem, fieldChange.fieldName, fieldChange.newValue);
//     }

//     applyChanges(dataItem: object, fieldChangeSet: FieldChangeSet) {
//         fieldChangeSet.fieldChanges.forEach(fieldChange => FieldPath.setValueFromPropertyPath(dataItem, fieldChange.fieldName, fieldChange.newValue));
//     }

//   }


// export class EstimateItemRecalc {

//     static forceTakeoffQuantityToOne(estimateItem: EstimateItem): FieldChangeSet {
//         const fieldChanges = new FieldChangeSet();

//         let takeoffQuantityMultiplier = estimateItem.takeoffQuantityMultiplier; 
//         // force the takeoff qty to 1
//         if (takeoffQuantityMultiplier == 0 || takeoffQuantityMultiplier == undefined) {
//             takeoffQuantityMultiplier = 1;

//             fieldChanges.addChange(new FieldChange(EstimateItem.nameof("takeoffQuantityMultiplier"), takeoffQuantityMultiplier, estimateItem.takeoffQuantityMultiplier));
//         }

//         let takeoffQuantityAdjusted = 1;
//         if (takeoffQuantityAdjusted != estimateItem.takeoffQuantityAdjusted)
//             fieldChanges.addChange(new FieldChange(EstimateItem.nameof("takeoffQuantityAdjusted"), takeoffQuantityAdjusted, estimateItem.takeoffQuantityAdjusted));

//         let takeoffQuantity = takeoffQuantityAdjusted / takeoffQuantityMultiplier;
//         if (takeoffQuantity != estimateItem.takeoffQuantity)
//             fieldChanges.addChange(new FieldChange(EstimateItem.nameof("takeoffQuantity"), takeoffQuantity, estimateItem.takeoffQuantity));

//         return fieldChanges;
//     }

//   static recalcOnTotalChange(estimate: Estimate, estimateItem: EstimateItem, fieldName: string, newValue: number): FieldChangeSet {
//     const fieldChanges = new FieldChangeSet();

//     let takeoffQuantityAdjusted = Object.defaultIfUndefined<number>(estimateItem.takeoffQuantityAdjusted, 0);

//     // these fields are pain in the neck because we need to distribute changes to
//     // all the costItems  
//     const isUnitCost = fieldName == EstimateItem.nameof("totalUnitCost");
//     const isTotal = fieldName == EstimateItem.nameof("total");
//     let totalsAbs = 0;
//     let defaultCostItem: CostItem | undefined;
//     let total = 0;
//     const costItems = estimateItem.getCostItemsAsArray();

//     // only handle these two fields here
//     if ( ! (isUnitCost || isTotal))
//         return fieldChanges;

//     let oldValue = isUnitCost ? estimateItem.totalUnitCost : estimateItem.total;
    
//     fieldChanges.addChange(new FieldChange(fieldName, newValue, oldValue));

//     // gather up the sum of totals for all the cost items
//     costItems.forEach(costItem => {

//         total = Object.defaultIfUndefined<number>(costItem.total, 0);

//         if (costItem.costType != undefined && costItem.costType.isDefaultType) {
//             defaultCostItem = costItem;
//             //costItems.push(defaultCostItem);
//         }

//         totalsAbs += Math.abs(total);
//     });

//     //let grand = Object.defaultIfUndefined<number>(isUnitPrice ? estimateItem.totalUnitCost : estimateItem.total, 0);
//     let grand = Object.defaultIfUndefined<number>(newValue, 0);

//     if (isUnitCost)
//         grand *= takeoffQuantityAdjusted;

//     // special case if takeoff qty is 0 and the user entered a non-zero total or totalunitprice
//     if (grand !== 0 && takeoffQuantityAdjusted === 0) {

//         let changes = EstimateItemRecalc.forceTakeoffQuantityToOne(estimateItem);
//         fieldChanges.addChanges(changes);
//         takeoffQuantityAdjusted = estimateItem.takeoffQuantityAdjusted;
//         let change = changes.getChange(EstimateItem.nameof("takeoffQuantityAdjusted"));
//         if (change) {
//             takeoffQuantityAdjusted = change.newValue as number;
//         }
//     }

//     // if we had no totals on the cost items, we put all the new total into the default item.
//     if (totalsAbs == 0) {

//         // If we did not find the default cost item on this estimateItem, we need to make one
//         if (defaultCostItem == undefined) {
//             let costType = estimate.getDefaultCostType();
//             defaultCostItem = estimateItem.createCostItem(costType);

//             if (defaultCostItem != undefined) {
//                 let fieldName = FieldPath.makeObjectPath(EstimateItem.nameof("costItemsByCode"), costType.code);
//                 defaultCostItem.total = grand;
//                 fieldChanges.addChange(new FieldChange(fieldName, defaultCostItem, undefined));
//             }
//         }
//     } else {
//         // OK, we have some costs in the the costs items, so we can do a weighted distribution
//         costItems.forEach(costItem => {
//             let wasNonNumber = false;

//             total = costItem.total;
//             if (total == undefined) {
//                 wasNonNumber = true;
//                 total = 0;
//             }

//             let factor = total / totalsAbs;
//             let newTotal = factor * grand;

//             // don't bother setting an undefined to zero here
//             if (!(newTotal === 0 && wasNonNumber)) {
//                 let fieldName = FieldPath.makeObjectPath(EstimateItem.nameof("costItemsByCode"), costItem.costType.code, CostItem.nameof("total"));
//                 fieldChanges.addChange(new FieldChange(fieldName, newTotal, costItem.total));
//                 //costItem.total = newTotal;
//               }
//         });
//     }

//     // now fix up all the unitcosts on the costitems
//     costItems.forEach(costItem => {
//         let unitCost = costItem.unitCost;
//         let total = costItem.total;
//         const wasNonNumber = (!unitCost && unitCost !== 0);

//         if (takeoffQuantityAdjusted)
//             unitCost = total / takeoffQuantityAdjusted;
//         else
//             unitCost = 0;

//         if (!(unitCost === 0 && wasNonNumber)) {
//             let fieldName = FieldPath.makeObjectPath(EstimateItem.nameof("costItemsByCode"), costItem.costType.code, CostItem.nameof("unitCost"));
//             fieldChanges.addChange(new FieldChange(fieldName, unitCost, costItem.unitCost));
//             //costItem.unitCost = unitCost;
//         }
//     });

//     return fieldChanges;
// }

// public static grandTotalChanged(estimate: Estimate, estimateItem: EstimateItem, newValue: number, oldValue): FieldChangeSet {
//     const delta = newValue - oldValue;
//     const fieldChanges = new FieldChangeSet();
//     let wbsItems = estimateItem.getWbsItemsAsArray();

//     wbsItems.forEach(wbsItem => {
//         let fieldName = FieldPath.makeObjectPath(EstimateItem.nameof("wbsItemsByCode"), wbsItem.wbsType.code, FieldPath.nameof<WbsItem>("total"));
//         fieldChanges.addChange(new FieldChange(fieldName, wbsItem.total = delta, wbsItem.total));
//         wbsItem.total += delta;
//         wbsItem.recalcOnFieldChange(FieldPath.nameof<WbsItem>("total"),undefined, undefined); //, wbsItem.total - delta, wbsItem.total);
//     });

//     return fieldChanges
// }


// public recalcOnFieldChange(estimate: Estimate, estimateItem: EstimateItem, fieldNameChanged: string, newValue: number, oldValue: number): FieldChangeSet {
//     const fieldChanges = new FieldChangeSet();
//     const isGroupRow = estimateItem instanceof EstimateItemGroupRow;
//     let recalcGrandTotal = true;

//     // lets see if it is a costItem field 
//     let cifn = estimateItem.getCostItemAndFieldName(fieldNameChanged);
//     if (cifn) {
//         let costItem = cifn.costItem;
//         if (costItem)
//             costItem.recalcFromParentOnFieldChange(estimateItem, cifn.fieldName, "Recalculation", isGroupRow); // TODO: changemethod
//     } else {
//         // we have a non-costitem field
//         let takeoffQuantity = Object.defaultIfUndefined<number>(estimateItem.takeoffQuantity, 0);
//         let takeoffQuantityAdjusted = Object.defaultIfUndefined<number>(estimateItem.takeoffQuantityAdjusted, 0);
//         let takeoffQuantityMultiplier = Object.defaultIfUndefined<number>(estimateItem.takeoffQuantityMultiplier, 1);
//         const costItems = estimateItem.getCostItemsAsArray();

//         switch (fieldNameChanged) {
//             case EstimateItem.nameof("takeoffQuantity"): {
//                 let takeoffQuantityAdjusted = takeoffQuantity * takeoffQuantityMultiplier;
//                 fieldChanges.addChange(new FieldChange(EstimateItem.nameof("takeoffQuantityAdjusted"), takeoffQuantityAdjusted, estimateItem.takeoffQuantityAdjusted));
 
//                 costItems.forEach(costItem => {
//                     costItem.recalcFromTakeoffQuantity(takeoffQuantityAdjusted, isGroupRow);
//                 });
//                 break;
//             }

//             case EstimateItem.nameof("takeoffQuantityAdjusted"): {
//                 if (takeoffQuantityMultiplier) {
//                     let takeoffQuantity = takeoffQuantityAdjusted / takeoffQuantityMultiplier;
//                     fieldChanges.addChange(new FieldChange(EstimateItem.nameof("takeoffQuantity"), takeoffQuantity, estimateItem.takeoffQuantity));
//                 }
                
//                 costItems.forEach(costItem => {
//                     costItem.recalcFromTakeoffQuantity(newValue, isGroupRow);
//                 });
//                 break;
//             }

//             case EstimateItem.nameof("takeoffQuantityMultiplier"): {
//                 let takeoffQuantityAdjusted = takeoffQuantity * takeoffQuantityMultiplier;
//                 fieldChanges.addChange(new FieldChange(EstimateItem.nameof("takeoffQuantityAdjusted"), takeoffQuantityAdjusted, estimateItem.takeoffQuantityAdjusted));
                
//                 costItems.forEach(costItem => {
//                     costItem.recalcFromTakeoffQuantity(takeoffQuantityAdjusted, isGroupRow);
//                 });
//                 break;
//             }

//             case EstimateItem.nameof("takeoffUnit"): {
//                 // TODO automatically convert to the new unit
//                 break;
//             }

//             case EstimateItem.nameof("total"): {
//                 // This is a complicated case
//                 if (!isGroupRow) {
//                     let changes = EstimateItemRecalc.recalcOnTotalChange(estimate, estimateItem, fieldNameChanged, newValue);
//                     fieldChanges.addChanges(changes);

//                 }
//                 else {
//                     // TODO redistribution across items
//                 }
//                 break;
//             }

//             case EstimateItem.nameof("totalUnitCost"): {
//                 if (!isGroupRow)  {
//                       let changes = EstimateItemRecalc.recalcOnTotalChange(estimate, estimateItem, fieldNameChanged, newValue);
//                       fieldChanges.addChanges(changes);
//                 }
//                 else {
//                     // TODO redistribution across items
//                 }
//                 break;
//             }

//             case EstimateItem.nameof("description"):
//             case EstimateItem.nameof("itemCode"): {
//                 recalcGrandTotal = false;
//                 break;
//             }

//             default: {
//                 // TODO add more fields
//                 break;
//             }
//         }
//     }

//     if (recalcGrandTotal) {
//         const costItems = estimateItem.getCostItemsAsArray();
//         let oldTotal = Object.defaultIfUndefined<number>(estimateItem.total, 0);
//         let oldTotalUnitCost = Object.defaultIfUndefined<number>(estimateItem.totalUnitCost, 0);

//         let totalUnitCost = 0;
//         let total = 0;
//         costItems.forEach(costItem => {
//             totalUnitCost += Object.defaultIfUndefined<number>(costItem.unitCost, 0);
//             total += Object.defaultIfUndefined<number>(costItem.total, 0);
//         });

//         if (total != oldTotal) {
//               EstimateItemRecalc.grandTotalChanged(estimate, estimateItem, total, oldTotal);
//               fieldChanges.addChange(new FieldChange(EstimateItem.nameof("total"), total, oldTotal));
//               fieldChanges.addChange(new FieldChange(EstimateItem.nameof("totalUnitCost"), totalUnitCost, oldTotalUnitCost));
//         }
//     }

//     return fieldChanges;
//     }

// }


