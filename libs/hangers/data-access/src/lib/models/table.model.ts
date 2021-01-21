import { DistributionDimensions } from "./distribution-dimensions.model";

export interface Table{
    id: string;
    presetName: string;
    distributionDimensionsList : Array<DistributionDimensions>;
}