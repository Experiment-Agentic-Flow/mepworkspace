export enum ProcessingStep {
  Mapping = 'mapping',
  BusinessRules = 'business-rules',
  RawDataTransformation = 'raw-data',
  MatchingComparison = 'matching-comparison',
}

export const PROCESSING_STEP_LABELS: Record<ProcessingStep, string> = {
  [ProcessingStep.Mapping]: 'Mapping',
  [ProcessingStep.BusinessRules]: 'Business Rules Configuration',
  [ProcessingStep.RawDataTransformation]: 'Raw Data Transformation',
  [ProcessingStep.MatchingComparison]: 'Matching & Comparison',
};

export const PROCESSING_STEP_ICONS: Record<ProcessingStep, string> = {
  [ProcessingStep.Mapping]: 'arrow_right_circle',
  [ProcessingStep.BusinessRules]: 'circle_outline',
  [ProcessingStep.RawDataTransformation]: 'circle_outline',
  [ProcessingStep.MatchingComparison]: 'circle_outline',
};
