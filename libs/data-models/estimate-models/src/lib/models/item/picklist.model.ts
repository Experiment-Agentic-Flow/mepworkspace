import { MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';
import { FittingDetail } from "./fittingDetail-model";
import { Fitting } from "./scheduleFittings-model";
import { Discriminator, DiscriminatorIndustry } from "../discriminator.model";

export enum ContextSetting {
    Seed,           //published: not; this is the dirty copy of seed prior to publishing
    Tenant,         //published: not; this is the dirty copy of tenant prior to publishing
    Estimate,       // estimate
    Seed_Publish,   // published version of seed NUD
    Tenant_Publish  // published version of tenant NUD
}

export interface SystemViewModel {
    id: string;
    context: ContextSetting;
    estimateId: string;
    name: string;
    color: string;
    measurementSystem: MeasurementSystem;
    createdDate: Date | string | null;
    modifiedDate: Date | string | null;
    delete: boolean;
    jobItem: boolean;
    originalSeedSystemId: string;
    discriminator: Discriminator;
    industry: DiscriminatorIndustry;
}

export interface Hardware {
    id: string;
    fittingDetail: FittingDetail;
    fittingMetaData: Fitting;
    createdDate: Date | string | null;
}

export interface PickListViewModel {
    id: string;
    context: ContextSetting;
    name: string;
    used: boolean;
    imageBase64: string;
    estimateId: string;
    tid: string;
    parts: Hardware[];
    systemOrder: SystemOrder[];
    createdDate: Date | string | null;
    modifiedDate: Date | string | null;
    jobItem: boolean;
    discriminator: Discriminator;
    industry: DiscriminatorIndustry;
}

export interface SystemOrder {
    systemId?: string;
    order?: number;
}



export class PickListViewModelClass implements PickListViewModel {

    constructor() {
        this.name = '';
        this.context = ContextSetting.Seed;
        this.createdDate = null;
        this.modifiedDate = null;
    }

    id: string;
    context: ContextSetting;
    name: string;
    used: boolean;
    imageBase64: string;
    estimateId: string;
    tid: string;
    parts: Hardware[];
    systemOrder: SystemOrder[];
    createdDate: Date | string | null;
    modifiedDate: Date | string | null;
    jobItem: boolean;
    discriminator: Discriminator;
    industry: DiscriminatorIndustry;
}

export interface CustomSizeData {
    laborHours?: number;
    unitPrice?: number;
    itemId: string;
    size: string;
}

export interface SeedSystemPayload
{
    systems: SystemViewModel[];
    picklists: PickListViewModel[];
}
