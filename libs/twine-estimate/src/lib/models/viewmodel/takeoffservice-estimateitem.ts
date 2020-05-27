import { MEPAuditViewEstimateItemDto as TakeoffServiceEstimateItemDto } from "@hcworkspace/twine-persist";
import { EstimateItem } from "../../components/estimate/spreadsheet/data/EstimateItem";
import { CostItem } from "../../components/estimate/spreadsheet/data/CostItem";
import { Undefined } from "../../components/estimate/spreadsheet/util/undefined";

// this is just a utility class with static methods.  Ideally this will move to to twine-persist
export class TakeoffServiceEstimateItem {

    public static loadFromEstimateItem(dto: TakeoffServiceEstimateItemDto, estimateItem: EstimateItem) {
        dto.groupId = estimateItem.estimateId;
        dto.itemId = estimateItem.id;
        dto.secondaryPayload = TakeoffServiceEstimateItem.stringifyPayload(estimateItem);
    }

    public static getEstimateItem(dto: TakeoffServiceEstimateItemDto): EstimateItem {
        let estimateId = dto.groupId;
        let estimateItemId = dto.itemId;
        let estimateItem = new EstimateItem(estimateId, estimateItemId);

        TakeoffServiceEstimateItem.parsePayload(estimateItem, dto.secondaryPayload);

        return estimateItem;
    }

    public static stringifyPayload(estimateItem: EstimateItem): string {
        let payload: any = estimateItem.toDto();

        return JSON.stringify(payload);
    }

    public static parsePayload(estimateItem: EstimateItem, payload: string) {
        let badfieldname = '"itemDescription"';
        
      
        if (payload.indexOf(badfieldname) >= 0) {
            estimateItem.description = "This item is invalid, probably because we have changed the definition of an item during develoment";
            estimateItem.invalidItem = true;
        }
        else {
            let stopAtDescrip = "U210333";
            
            let json = JSON.parse(payload);
           
            estimateItem.fromDto(json);
            
            if (estimateItem.description == stopAtDescrip) {
                let breakhere = 1;
            }

            // TODO: remove at some point
            // we were saving data that was not fully-formed, fix it up
            EstimateItem.initializeCalculationValues(estimateItem);
            estimateItem.totalUnitCost = 0;
            estimateItem.total = 0;
            if (estimateItem.costs) {
                Object.keys(estimateItem.costs).forEach(costTypeCode => {
                    let cost = estimateItem.costs[costTypeCode];
                    CostItem.initializeCalculationValues(cost, estimateItem.takeoffQuantityAdjusted);
                    estimateItem.totalUnitCost += Undefined.toZero(cost.unitCostAdjusted);
                    estimateItem.total += Undefined.toZero(cost.totalAdjusted);                              
                });
            }            
        }
    }
}