import { ContextSetting, Discriminator } from "@hcworkspace/data-models/estimate-models";
import { MeasurementSystem } from "@hcworkspace/hcui/estimates/data-access";

export interface SystemSetupPayload {
    estimateId: string;
    context: ContextSetting;
    systems: SystemSetupViewModel[];
    discriminator?: Discriminator;
  }
  
  export interface SystemSetupViewModel {
    id: string;
    context: ContextSetting;
    estimateId: string;
    name: string;
    color: string;
    createdDate: Date | string | null;
    modifiedDate: Date | string | null;
    delete: boolean;
    pickLists: PickListSetupViewModel[];
    update: boolean; // used in app to indicate if this object is in update mode
    jobItem: boolean;
    measurementSystem: MeasurementSystem;
    originalSeedSystemId: string;
    discriminator: Discriminator;
  }
  
  export interface PickListSetupViewModel {
    id: string;
    context: ContextSetting;
    name: string;
    used: boolean;
    imageBase64: string;
    estimateId: string;
    tid: string;
    createdDate: Date | string | null;
    modifiedDate: Date | string | null;
    jobItem: boolean;
    discriminator: Discriminator;
  }