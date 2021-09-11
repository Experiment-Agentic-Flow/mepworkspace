import { ContextSetting, Hardware, SystemOrder, PickList } from '@hcworkspace/hcui/picklist/data-access';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

export class PickListViewModel implements PickList {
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
