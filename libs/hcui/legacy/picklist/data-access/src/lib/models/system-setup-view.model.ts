import { Discriminator } from '@hcworkspace/data-models/estimate-models';
import { PickListSetupViewModel } from './picklist-setup-view.model';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { ContextSetting } from './context-setting.model';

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
