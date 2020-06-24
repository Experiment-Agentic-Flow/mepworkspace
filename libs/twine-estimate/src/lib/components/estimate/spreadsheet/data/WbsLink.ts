//
//
//
//
// NOTE:
// we do not use WbsLinks in the Mongo DB.
// This code remains here as long as we find value in loading teh MockData Estimate
//
//
//
//
//

import { EstimatingEntity } from "./TwineRec"
import { Estimate } from "./Estimate"

export class WbsLinkBase extends EstimatingEntity {
    itemId: string;
    wbsItemId: string;
}

export class WbsLink extends WbsLinkBase {
    static typeId: string = "2B9AD6FA-C852-4C7F-9245-C8B21514A09A";
    static typeDisplayName = "Wbs Link"; // nomenclature
    //static serverRoute = "estimating/estimatewbstoitemlinks";

    constructor(estimateId: string, itemId: string, wbsItemId: string) {
        super(estimateId, WbsLink.typeId, wbsItemId);
        this.itemId = itemId;
        this.wbsItemId = wbsItemId;

    }

    // static promoteJSONRec(record: object, estimate: Estimate | undefined): WbsLink {
    //     let wbsLink = record as WbsLink;

    //     if (typeof (record["id"]) == "number")
    //         record["id"] = record["id"].toString();

    //     Object.setPrototypeOf(wbsLink, WbsLink.prototype);

    //     if (estimate != undefined) {
    //         wbsLink.estimate = estimate;
    //         wbsLink.estimateId = estimate.id;
    //     }

    //     wbsLink.typeId = WbsLink.typeId;
    //     //wbsLink.groupType = ViewRecGroupType.None;

    //     return wbsLink;
    // }

    get typeDisplayName(): string {
        return WbsLink.typeDisplayName;
    }

    // get serverRoute(): string {
    //     return WbsLink.serverRoute;
    // }

    // public idChanged(idOriginal: string, idNew: string) {
    //     // nothing to do
    // }
}
