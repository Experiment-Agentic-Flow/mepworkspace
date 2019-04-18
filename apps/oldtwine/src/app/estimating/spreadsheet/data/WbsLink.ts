import { EstimatingEntity } from "./EstRec"
import { Estimate } from "./Estimate"
import { ViewUtils, ViewRecGroupType } from "../view/ViewUtils"

export class WbsLinkBase extends EstimatingEntity {
    itemId: number;
    wbsId: number;
}

export class WbsLink extends WbsLinkBase {
    static typeId: string = "2B9AD6FA-C852-4C7F-9245-C8B21514A09A";
    static typeDisplayName = "Wbs Link"; // nomenclature
    static serverRoute = "estimating/estimatewbstoitemlinks";

    constructor(estimateId: number, itemId: number, wbsId: number) {
        super(estimateId, WbsLink.typeId);
        this.itemId = itemId;
        this.wbsId = wbsId;

    }

    static promoteJSONRec(record: Object, estimate: Estimate | undefined): WbsLink {
        let wbsLink = record as WbsLink;

        Object.setPrototypeOf(wbsLink, WbsLink.prototype);

        if (estimate != undefined) {
            wbsLink.estimate = estimate;
            wbsLink.estimateId = estimate.id;
        }

        wbsLink.typeId = WbsLink.typeId;
        wbsLink.groupType = ViewRecGroupType.None;

        return wbsLink;
    }

    get typeDisplayName(): string {
        return WbsLink.typeDisplayName;
    }

    get serverRoute(): string {
        return WbsLink.serverRoute;
    }

    public idChanged(idOriginal: number, idNew: number) {
        // nothing to do
    }
}
