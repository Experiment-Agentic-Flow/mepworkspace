import { Fitting } from "../../item/models/scheduleFittings-model";
import { FittingDetail } from "../../item/models/fittingDetail-model";

export interface ConfigureItemView {
    id: string;
    estimateid: string;
    configureMaterialId: string;
    fittingView: FittingView[]; //our tabs with items in them
    context: string;
    createdDate: Date | string | null;
    modifiedDate: Date | string | null;
}

export interface FittingView {
    id: string;
    fittingName: string;
    //dev note: this interface will have an items collection/list attribute eventually
    parts: Part[];
}

export interface Part {
    fittingMetaData: Fitting;
    fittingDetail: FittingDetail;
}