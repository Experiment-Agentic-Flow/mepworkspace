import { ProcessingStep } from '../enums';

export interface StepMetadata {
  value: ProcessingStep;
  label: string;
  icon: string;
  enabled: boolean;
}
