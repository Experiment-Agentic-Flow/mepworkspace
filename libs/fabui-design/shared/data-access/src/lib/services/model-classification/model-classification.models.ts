/** Lifecycle / panel classification for project models in the 3D viewer. */
export type ModelClassificationType = 'new' | 'draft' | 'corsa' | 'reference' | 'other';

export interface ModelClassification {
  modelId: string;
  projectId: string;
  type: ModelClassificationType;
  bomStatus: 'none' | 'processing' | 'ready' | 'failed';
  classifiedAt?: Date;
  classifiedBy?: string;
}

/** Default opacity for reference models in the viewer (0–1). */
export const DEFAULT_REFERENCE_MODEL_OPACITY = 0.05;

/**
 * @deprecated Use `ModelClassificationService.referenceOpacity()` for dynamic values.
 * Kept for backwards compatibility — alias for `DEFAULT_REFERENCE_MODEL_OPACITY`.
 */
export const REFERENCE_MODEL_OPACITY = DEFAULT_REFERENCE_MODEL_OPACITY;

