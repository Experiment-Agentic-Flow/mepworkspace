import { MEPAuditViewEstimateItemDto as TakeoffServiceEstimateItemDto } from "@hcworkspace/twine-persist";
import { EstimateItem as EstimateItem} from "../../components/estimate/spreadsheet/data/EstimateItem";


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
            
            let json = JSON.parse(payload);
           
            estimateItem.fromDto(json);
        }
    }
}