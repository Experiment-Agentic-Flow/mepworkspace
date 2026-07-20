/**
 * Represents an annotation to delete, uniquely identified by
 * a measurement (group/multiPage) id and an annotation id.
 */
export interface AnnotationToDeleteInfo {
  /**
   * Measurement-level id that groups the annotation (multiPageId if present, otherwise groupId).
   */
  measurementId: string;
  /**
   * Specific annotation id within the measurement/group to delete.
   */
  annotationId: string;
}
