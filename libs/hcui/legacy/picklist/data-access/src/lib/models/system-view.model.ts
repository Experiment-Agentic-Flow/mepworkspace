import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ContextSetting } from './context-setting.model';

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
