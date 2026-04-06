import { FileJobStepName, ProcessingStep } from '../enums';
import { StepMetadata } from '../models';

/**
 * Maps FileJobStepName (backend) to ProcessingStep (frontend UI routing)
 */
export const STEP_ROUTE_MAP: Record<FileJobStepName, ProcessingStep> = {
  [FileJobStepName.Ingestion]: ProcessingStep.Mapping,
  [FileJobStepName.Mapping]: ProcessingStep.Mapping,
  [FileJobStepName.BusinessRulesConfiguration]: ProcessingStep.BusinessRules,
  [FileJobStepName.RawDataTransformation]: ProcessingStep.RawDataTransformation,
  [FileJobStepName.MatchingAndComparison]: ProcessingStep.MatchingComparison,
};

/**
 * Workflow sequence for navigation (back/continue buttons)
 */
export const WORKFLOW_STEPS_SEQUENCE: readonly ProcessingStep[] = [
  ProcessingStep.Mapping,
  ProcessingStep.BusinessRules,
  ProcessingStep.RawDataTransformation,
  ProcessingStep.MatchingComparison,
];

export const WORKFLOW_STEPS_METADATA: readonly StepMetadata[] = [
  {
    value: ProcessingStep.Mapping,
    label: 'Mapping',
    icon: 'arrow_right_circle',
    enabled: true,
  },
  {
    value: ProcessingStep.BusinessRules,
    label: 'Business Rules Configuration',
    icon: 'circle_outline',
    enabled: false,
  },
  {
    value: ProcessingStep.RawDataTransformation,
    label: 'Raw Data Transformation',
    icon: 'circle_outline',
    enabled: false,
  },
  {
    value: ProcessingStep.MatchingComparison,
    label: 'Matching & Comparison',
    icon: 'circle_outline',
    enabled: false,
  },
];
