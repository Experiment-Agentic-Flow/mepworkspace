import { ContextSetting } from './context-setting.model';
import { Hardware } from './hardware.model';
import { SystemOrder } from './system-order.model';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

export interface PickList {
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
