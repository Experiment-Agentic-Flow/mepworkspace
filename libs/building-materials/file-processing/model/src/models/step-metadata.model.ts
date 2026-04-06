import { ProcessingStep } from '../enums';

/**
 * Step metadata for displaying step information in the workflow header
 */
export interface StepMetadata {
  value: ProcessingStep;
  label: string;
  icon: string;
  enabled: boolean;
}
