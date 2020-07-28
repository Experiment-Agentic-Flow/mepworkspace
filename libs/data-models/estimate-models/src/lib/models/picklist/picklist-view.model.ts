import { Discriminator, DiscriminatorIndustry } from "../discriminator.model";
import { ContextSetting } from "./context-setting.model";
import { Hardware } from "./hardware.model";
import { SystemOrder } from "./system-order.model";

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
  industry?: DiscriminatorIndustry;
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
  industry?: DiscriminatorIndustry;
}