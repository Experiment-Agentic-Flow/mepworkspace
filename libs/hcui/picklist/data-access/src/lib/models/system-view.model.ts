import { MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';
import { Discriminator, DiscriminatorIndustry, ContextSetting } from '@hcworkspace/data-models/estimate-models';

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
