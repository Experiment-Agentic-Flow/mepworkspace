import { Discriminator } from "@hcworkspace/data-models/estimate-models";
import { ContextSetting } from "./context-setting.model";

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
