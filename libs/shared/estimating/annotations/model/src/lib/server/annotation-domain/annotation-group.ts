import { Annotation } from './annotation';

/**
 * @remarks See server side definition of AnnotationGroup as AnnotationGroupView here: https://bitbucket.trimble.tools/projects/MP/repos/annotationservice/browse/src/AnnotationService/Models/Annotation/AnnotationGroupView.cs
 */
export type AnnotationGroup<TAnnotation extends Annotation = Annotation> = {
  id: string;
  annotations: TAnnotation[];
  drawingId: string;
  estimateLineItemId: string;
  user?: AnnotationGroupUser;
} & AnnotationGroupProps;

/**
 * A subset of the properties found on an AnnotationGroup that may also be attached to an UngroupedAnnotation.
 */
export interface AnnotationGroupProps {
  /**
   * "Annotation Description" - can be set by the user
   */
  customDescription?: string;
  /**
   * "Item Description" - corresponds to the description of the item that it's linked to
   */
  description?: string;
  detailScaleMultiplier?: number;
  multiPageId?: string;
  estimateId: string;
  subJobId?: string;
  totalIsoLength?: number;
  workspaceId?: string;
  sourceName?: string;
  order: number;
}

export interface AnnotationGroupUser {
  id: string;
  name: string;
}
