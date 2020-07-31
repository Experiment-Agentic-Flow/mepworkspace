import { Discriminator } from "@hcworkspace/data-models/estimate-models";
import { SystemSetupViewModel } from "./system-setup-view.model";
import { ContextSetting } from "./context-setting.model";

export interface SystemSetupPayload {
  estimateId: string;
  context: ContextSetting;
  systems: SystemSetupViewModel[];
  discriminator?: Discriminator;
}
