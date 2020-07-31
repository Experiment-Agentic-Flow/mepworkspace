import { Industry } from "../settings-models/company-settings.model";
import { Fitting } from "../item/scheduleFittings-model";
import { FittingDetail } from "../item/fittingDetail-model";

export interface CreateCustomBDItemModel
{
    fittingEntryID: string;
    estimateId: string;
    picklistId: string;
    industry:  Industry;
    fittingMetaData: Fitting;
    fittingDetail:  FittingDetail;
}