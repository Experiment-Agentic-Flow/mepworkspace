import { PsetDefinition } from "@hcworkspace/livecount/quantity-takeoff/model";

export interface ModelMetadata {
    modelId: string;
    connectFileId: string;
    activeProperties: PsetDefinition[];
    groupingDefinition: string[];
    dataOceanUrl: string;
}