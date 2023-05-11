import { MEPAuditViewEstimateItemDto as TakeoffServiceEstimateItemDto } from "../dto/estimate-item";
import { Undefined } from "@hcworkspace/ecui/utils-common";
import { EstimateItem } from "libs/ecui/shared/estimates/feature/src/lib/data/EstimateItem";
import { CostItem } from "libs/ecui/shared/estimates/feature/src/lib/data/CostItem";

// this is just a utility class with static methods.  Ideally this will move to estimate utils library
export class TakeoffServiceEstimateItem {

    public static loadFromEstimateItem(dto: TakeoffServiceEstimateItemDto, estimateItem: EstimateItem) {
        dto.groupId = estimateItem.estimateId;
        dto.itemId = estimateItem.id;
        dto.secondaryPayload = TakeoffServiceEstimateItem.stringifyPayload(estimateItem);
        dto.payload = estimateItem.toDto();
    }
    /*** Construct Estimate Item Service***/
    // public static getEstimateItem(dto: TakeoffServiceEstimateItemDto): EstimateItem {
    //     const estimateId = dto.groupId;
    //     const estimateItemId = dto.itemId;
    //     const estimateItem = new EstimateItem(estimateId, estimateItemId);

    //     TakeoffServiceEstimateItem.parsePayload(estimateItem, dto.secondaryPayload);

    //     return estimateItem;
    // }

    /*** Construct Estimate Item Service***/
    public static getEstimateItem(dto: EstimateItem): EstimateItem {
        const estimateId = dto.estimateId;
        const estimateItemId = dto.id;
        const estimateItem = new EstimateItem(estimateId, estimateItemId);

        //If dto has assemblyHeaderId rather than assemblyMemberId, After creating new instance isNormalItem should be false because item is an assembly header.
        estimateItem.isNormalItem = !(dto.assemblyHeaderId && !dto.assemblyMemberId);

        TakeoffServiceEstimateItem.parsePayload(estimateItem, dto);

        return estimateItem;
    }
    public static stringifyPayload(estimateItem: EstimateItem): string {
        const payload: any = estimateItem.toDto();        
        return JSON.stringify(payload);
    }
    public static parsePayload(estimateItem: EstimateItem, payload: any) {
        //const badfieldname = '"itemDescription"';
        /*** Construct Estimate Item Service***/
        // if (payload.indexOf(badfieldname) >= 0) {
        //     estimateItem.description = "This item is invalid, probably because we have changed the definition of an item during develoment";
        //     estimateItem.invalidItem = true;
        // }
        // else {
            const json = typeof payload === "string" ? JSON.parse(payload) : payload;
            const checkConsistency = true; // TODO: make this some sort of setting

            estimateItem.fromDto(json);

            // TODO: remove at some point
            // we were saving data that was not fully-formed, fix it up
            EstimateItem.initializeCalculationValues(estimateItem);
            estimateItem.totalUnitCost = 0;
            estimateItem.total = 0;
            // TODO: Improve UT coverage here and other places
            if (estimateItem.costs) {
                const isGroupRow = estimateItem.isAssemblyHeader; 
                Object.keys(estimateItem.costs).forEach(costTypeCode => {
                    const cost = estimateItem.costs[costTypeCode];
                    // catch empty items and skip them
                    if ( ! CostItem.isCostItemEmpty(cost)) {
                        if (checkConsistency) {
                            const costTypeFlags = CostItem.defaultCostCategoryFlags(cost.costCategory);                    
                            const inconsistentField = CostItem.calculationIsInconsistentOn(cost, costTypeFlags, estimateItem.takeoffQuantityAdjusted, isGroupRow);
                            if  (inconsistentField) {
                                // Commented out to reduce console logs
                                // DEV: Uncomment when you need it but don't check it in
                                //console.log("TakeoffServiceEstimateItem.parsePayload inconsistent cost item " + costTypeCode + " " + inconsistentField);
                                CostItem.initializeCalculationValues(cost, costTypeFlags, estimateItem.takeoffQuantityAdjusted);
                            }
                        }
                        estimateItem.totalUnitCost += Undefined.toZero(cost.unitCostAdjusted);
                        estimateItem.total += Undefined.toZero(cost.totalAdjusted);
                    }
                });
            }
       //}
    }
}
