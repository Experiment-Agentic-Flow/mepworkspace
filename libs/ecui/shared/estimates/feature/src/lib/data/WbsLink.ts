import { EstimatingEntity } from "./TwineRec"

export class WbsLinkBase extends EstimatingEntity {
    itemId: string;
    wbsItemId: string;
}

export class WbsLink extends WbsLinkBase {
    static typeId = "2B9AD6FA-C852-4C7F-9245-C8B21514A09A";
    static typeDisplayName = "Wbs Link";

    constructor(estimateId: string, itemId: string, wbsItemId: string) {
        super(estimateId, WbsLink.typeId, wbsItemId);
        this.itemId = itemId;
        this.wbsItemId = wbsItemId;

    }

    get typeDisplayName(): string {
        return WbsLink.typeDisplayName;
    }
}
